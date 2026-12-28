import json
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import onnxruntime as ort

PAY_COLS = ["PAY_0", "PAY_2", "PAY_3", "PAY_4", "PAY_5", "PAY_6"]
BILL_COLS = ["BILL_AMT1", "BILL_AMT2", "BILL_AMT3", "BILL_AMT4", "BILL_AMT5", "BILL_AMT6"]
AMT_COLS = ["PAY_AMT1", "PAY_AMT2", "PAY_AMT3", "PAY_AMT4", "PAY_AMT5", "PAY_AMT6"]


def classify_ar_tier(prob: float, threshold: float) -> tuple[str, str]:
    if prob >= max(0.60, threshold + 0.25):
        return "CRITICAL_AR", "P1 · Direct Collections Call + Payment Plan"
    if prob >= threshold:
        return "ELEVATED_AR", "P2 · Pre-Due Reminder (SMS + Email)"
    if prob >= max(0.12, threshold * 0.55):
        return "WATCHLIST", "P3 · Automated Courtesy Notice"
    return "HEALTHY", "Standard Billing Cycle"


class PaymentDelayEngine:
    def __init__(self, models_dir: Path, default_threshold: float = 0.26) -> None:
        self.models_dir = models_dir
        self.default_threshold = default_threshold
        self.ready = False
        self.champion_model = "gb_classifier"
        self.input_name = "account_features"
        self.feature_cols: list[str] = []
        self.scaler = None
        self.sample_accounts: list[dict[str, Any]] = []
        self.session: ort.InferenceSession | None = None

    def load(self) -> None:
        scaler_path = self.models_dir / "feature_scaler.joblib"
        onnx_path = self.models_dir / "payment_delay_predictor.onnx"
        meta_path = self.models_dir / "model_metadata.json"
        samples_path = self.models_dir / "sample_accounts.json"

        bundle = joblib.load(scaler_path)
        self.scaler = bundle["scaler"]
        self.feature_cols = list(bundle["feature_cols"])
        if "optimal_threshold" in bundle:
            self.default_threshold = float(bundle["optimal_threshold"])

        if meta_path.exists():
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            self.champion_model = str(meta.get("champion_model", "gb_classifier"))

        if samples_path.exists():
            self.sample_accounts = json.loads(samples_path.read_text(encoding="utf-8"))

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        self.input_name = self.session.get_inputs()[0].name
        self.ready = True

    def _compute_features(self, rec: dict[str, Any]) -> tuple[np.ndarray, dict[str, float]]:
        d: dict[str, float] = {}
        for k, v in rec.items():
            if k in ("account_id", "target"):
                continue
            try:
                d[k] = float(v)
            except (TypeError, ValueError):
                d[k] = 0.0

        limit_bal = max(1.0, d.get("LIMIT_BAL", 50000.0))
        pays = [d.get(c, 0.0) for c in PAY_COLS]
        bills = [d.get(c, 0.0) for c in BILL_COLS]
        amts = [max(0.0, d.get(c, 0.0)) for c in AMT_COLS]

        d["MAX_DELAY_MONTHS"] = float(max(pays))
        d["AVG_DELAY_MONTHS"] = float(sum(pays) / len(pays))
        d["LATE_MONTHS_COUNT"] = float(sum(1 for p in pays if p > 0))
        d["UTILIZATION_RATIO"] = float(max(-1.0, min(5.0, bills[0] / limit_bal)))
        pos_bill_sum = max(1.0, sum(max(0.0, b) for b in bills))
        d["PAY_TO_BILL_RATIO"] = float(max(0.0, min(5.0, sum(amts) / pos_bill_sum)))
        d["BILL_TREND"] = float((bills[0] - bills[-1]) / limit_bal)

        vec = np.asarray([d.get(c, 0.0) for c in self.feature_cols], dtype=np.float32)
        return vec, d

    def score_batch(
        self,
        records: list[dict[str, Any]],
        account_ids: list[str],
        threshold: float | None = None,
        true_labels: list[int | None] | None = None,
    ) -> list[dict[str, Any]]:
        assert self.ready and self.session is not None and self.scaler is not None
        t0 = time.perf_counter()
        thr = self.default_threshold if threshold is None else float(threshold)

        vecs = []
        feat_maps = []
        for r in records:
            v, fm = self._compute_features(r)
            vecs.append(v)
            feat_maps.append(fm)

        X_raw = np.vstack(vecs).astype(np.float32)
        X_scaled = self.scaler.transform(X_raw).astype(np.float32)

        outs = self.session.run(None, {self.input_name: X_scaled})
        if len(outs) >= 2:
            probs = np.asarray(outs[1], dtype=np.float32)[:, 1]
        else:
            logits = np.asarray(outs[0], dtype=np.float32)
            e = np.exp(logits - logits.max(axis=1, keepdims=True))
            probs = (e / e.sum(axis=1, keepdims=True))[:, 1]

        batch_ms = round((time.perf_counter() - t0) * 1000.0, 3)
        per_ms = round(batch_ms / max(len(records), 1), 3)

        results: list[dict[str, Any]] = []
        for i, fm in enumerate(feat_maps):
            prob = float(probs[i])
            tier, action = classify_ar_tier(prob, thr)
            decision = "payment_delay" if prob >= thr else "on_time"
            bill1 = max(0.0, float(fm.get("BILL_AMT1", 0.0)))
            exposure = round(bill1 * prob, 2)

            factors = [
                {
                    "feature": "PAY_0 (Latest Status)",
                    "value": round(fm.get("PAY_0", 0.0), 2),
                    "impact_note": "Delayed" if fm.get("PAY_0", 0.0) > 0 else "Current / Revolving",
                },
                {
                    "feature": "LATE_MONTHS_COUNT",
                    "value": round(fm.get("LATE_MONTHS_COUNT", 0.0), 0),
                    "impact_note": f"{int(fm.get('LATE_MONTHS_COUNT', 0))} of 6 months past due",
                },
                {
                    "feature": "UTILIZATION_RATIO",
                    "value": round(fm.get("UTILIZATION_RATIO", 0.0) * 100.0, 1),
                    "impact_note": "High credit utilization" if fm.get("UTILIZATION_RATIO", 0.0) > 0.7 else "Moderate / Low utilization",
                },
                {
                    "feature": "PAY_TO_BILL_RATIO",
                    "value": round(fm.get("PAY_TO_BILL_RATIO", 0.0) * 100.0, 1),
                    "impact_note": "Low repayment coverage" if fm.get("PAY_TO_BILL_RATIO", 0.0) < 0.15 else "Healthy repayment ratio",
                },
            ]

            results.append({
                "account_id": account_ids[i],
                "delay_probability": round(prob, 6),
                "decision": decision,
                "risk_tier": tier,
                "collection_action": action,
                "outstanding_bill": round(bill1, 2),
                "expected_delayed_exposure": exposure,
                "utilization_ratio": round(fm.get("UTILIZATION_RATIO", 0.0), 4),
                "pay_to_bill_ratio": round(fm.get("PAY_TO_BILL_RATIO", 0.0), 4),
                "late_months_count": int(fm.get("LATE_MONTHS_COUNT", 0)),
                "threshold": round(thr, 4),
                "risk_factors": factors,
                "payment_history": [int(fm.get(c, 0)) for c in PAY_COLS],
                "raw_account": {k: round(v, 4) for k, v in fm.items()},
                "true_label": true_labels[i] if true_labels else None,
                "latency_ms": per_ms,
            })
        return results
