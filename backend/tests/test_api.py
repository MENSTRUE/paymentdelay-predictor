from fastapi.testclient import TestClient
from app.main import app


def test_health_endpoint():
    with TestClient(app) as client:
        res = client.get("/health")
        assert res.status_code == 200
        data = res.json()
        assert data["onnx_ready"] is True
        assert data["n_features"] == 29


def test_metrics_and_sample_queue():
    with TestClient(app) as client:
        m = client.get("/api/v1/metrics")
        assert m.status_code == 200
        assert "test_metrics" in m.json()

        s = client.get("/api/v1/samples")
        assert s.status_code == 200
        data = s.json()
        assert data["total_accounts"] == 6
        assert data["queue"][0]["delay_probability"] >= data["queue"][-1]["delay_probability"]


def test_score_high_risk_account():
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/score",
            json={
                "account": {
                    "account_id": "AR-RISK-99",
                    "LIMIT_BAL": 20000,
                    "AGE": 28,
                    "PAY_0": 2,
                    "PAY_2": 2,
                    "PAY_3": 2,
                    "BILL_AMT1": 19500,
                    "PAY_AMT1": 0,
                },
                "threshold": 0.26,
            },
        )
        assert res.status_code == 200
        data = res.json()
        assert data["decision"] == "payment_delay"
        assert data["delay_probability"] >= 0.26


def test_threshold_control():
    with TestClient(app) as client:
        low = client.get("/api/v1/samples?threshold=0.10").json()
        high = client.get("/api/v1/samples?threshold=0.85").json()
        assert low["flagged_accounts"] >= high["flagged_accounts"]


def test_batch_csv_scoring():
    csv_body = (
        "account_id,LIMIT_BAL,AGE,PAY_0,PAY_2,PAY_3,PAY_4,PAY_5,PAY_6,BILL_AMT1,PAY_AMT1\n"
        "AR-GOOD,150000,42,-1,-1,-1,-1,-1,-1,5000,5000\n"
        "AR-LATE,20000,26,2,2,2,0,0,0,18500,0\n"
    )
    with TestClient(app) as client:
        res = client.post(
            "/api/v1/batch-csv",
            files={"file": ("ar_portfolio.csv", csv_body.encode("utf-8"), "text/csv")},
            data={"threshold": "0.26"},
        )
        assert res.status_code == 200
        data = res.json()
        assert data["total_accounts"] == 2
        assert data["queue"][0]["account_id"] == "AR-LATE"
