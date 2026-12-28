import csv
import io
import json
import time
from pathlib import Path
from typing import Any

from app.inference.engine import PaymentDelayEngine


class PaymentService:
    def __init__(self, engine: PaymentDelayEngine, reports_dir: Path) -> None:
        self.engine = engine
        self.reports_dir = reports_dir

    def get_health(self) -> dict[str, Any]:
        return {
            "status": "ok" if self.engine.ready else "loading",
            "onnx_ready": self.engine.ready,
            "champion_model": self.engine.champion_model,
            "input_name": self.engine.input_name,
            "n_features": len(self.engine.feature_cols),
            "optimal_threshold": self.engine.default_threshold,
        }

    def get_metrics(self) -> dict[str, Any]:
        def _read(name: str) -> dict[str, Any]:
            p = self.reports_dir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

        return {
            "test_metrics": _read("test_metrics.json"),
            "validation_selection": _read("validation_selection.json"),
            "leakage_audit": _read("leakage_audit.json"),
            "onnx_validation": _read("onnx_validation.json"),
            "dataset_audit": _read("dataset_audit.json"),
        }

    def get_sample_queue(self, threshold: float | None = None) -> dict[str, Any]:
        t0 = time.perf_counter()
        samples = self.engine.sample_accounts
        if not samples:
            raise ValueError("No sample accounts available.")
        ids = [f"AR-SAMPLE-{i+1:03d}" for i in range(len(samples))]
        labels = [int(s["target"]) if "target" in s else None for s in samples]
        scored = self.engine.score_batch(samples, account_ids=ids, threshold=threshold, true_labels=labels)
        return self._summarize(scored, threshold, t0)

    def score_single(self, account_dict: dict[str, Any], threshold: float | None = None) -> dict[str, Any]:
        aid = str(account_dict.get("account_id") or "AR-CUSTOM-001")
        return self.engine.score_batch([account_dict], account_ids=[aid], threshold=threshold)[0]

    def score_csv(self, csv_bytes: bytes, threshold: float | None = None, max_rows: int = 1000) -> dict[str, Any]:
        t0 = time.perf_counter()
        text = csv_bytes.decode("utf-8-sig", errors="replace")
        reader = csv.DictReader(io.StringIO(text))
        if not reader.fieldnames:
            raise ValueError("CSV must contain a header row.")

        records: list[dict[str, Any]] = []
        ids: list[str] = []
        labels: list[int | None] = []

        for idx, row in enumerate(reader, start=1):
            aid = str(row.get("account_id") or row.get("ID") or f"AR-CSV-{idx:04d}").strip()
            rec: dict[str, Any] = {}
            for k, v in row.items():
                if k in ("account_id", "ID"):
                    continue
                if k in ("target", "y") and v not in (None, ""):
                    try:
                        rec["target"] = int(float(v))
                    except ValueError:
                        pass
                elif v not in (None, ""):
                    try:
                        rec[k] = float(v)
                    except ValueError:
                        pass
            records.append(rec)
            ids.append(aid)
            labels.append(rec.get("target"))
            if len(records) >= max_rows:
                break

        if not records:
            raise ValueError("CSV contains no valid account rows.")

        scored = self.engine.score_batch(records, account_ids=ids, threshold=threshold, true_labels=labels)
        return self._summarize(scored, threshold, t0)

    def _summarize(self, scored: list[dict[str, Any]], threshold: float | None, t0: float) -> dict[str, Any]:
        thr = self.engine.default_threshold if threshold is None else float(threshold)
        scored.sort(key=lambda x: (x["delay_probability"], x["expected_delayed_exposure"]), reverse=True)
        flagged = [x for x in scored if x["decision"] == "payment_delay"]
        critical = [x for x in scored if x["risk_tier"] == "CRITICAL_AR"]
        return {
            "total_accounts": len(scored),
            "flagged_accounts": len(flagged),
            "critical_accounts": len(critical),
            "total_outstanding_bill": round(sum(x["outstanding_bill"] for x in scored), 2),
            "total_expected_exposure": round(sum(x["expected_delayed_exposure"] for x in scored), 2),
            "threshold": round(thr, 4),
            "queue": scored[:200],
            "latency_ms": round((time.perf_counter() - t0) * 1000.0, 3),
        }
