import argparse
import csv
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))

from app.inference.engine import PaymentDelayEngine  # noqa: E402
from app.services.payment_service import PaymentService  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="Day 76 — PaymentDelay Predictor AR Collection CLI (ONNX CPU)")
    parser.add_argument("--csv", dest="csv_in", help="Optional AR portfolio CSV (if omitted, scores built-in samples)")
    parser.add_argument("--out", dest="csv_out", help="Optional output CSV path for prioritized collection queue")
    parser.add_argument("--threshold", type=float, default=0.26, help="Delay alert threshold (default: 0.26)")
    parser.add_argument("--json", action="store_true", help="Print JSON summary")
    args = parser.parse_args()

    engine = PaymentDelayEngine(models_dir=ROOT / "models", default_threshold=args.threshold)
    engine.load()
    service = PaymentService(engine=engine, reports_dir=ROOT / "reports")

    if args.csv_in:
        res = service.score_csv(Path(args.csv_in).read_bytes(), threshold=args.threshold)
    else:
        res = service.get_sample_queue(threshold=args.threshold)

    if args.csv_out and res["queue"]:
        cols = ["account_id", "delay_probability", "risk_tier", "outstanding_bill", "expected_delayed_exposure", "collection_action"]
        with Path(args.csv_out).open("w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=cols)
            writer.writeheader()
            for item in res["queue"]:
                writer.writerow({k: item[k] for k in cols})

    if args.json:
        print(json.dumps(res, indent=2))
    else:
        print(f"Accounts Scored    : {res['total_accounts']} ({res['latency_ms']} ms)")
        print(f"Flagged for AR     : {res['flagged_accounts']} (Critical: {res['critical_accounts']})")
        print(f"Expected Exposure  : ${res['total_expected_exposure']:,.2f}")


if __name__ == "__main__":
    main()
