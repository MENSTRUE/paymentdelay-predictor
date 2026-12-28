# Troubleshooting

* **Joblib version mismatch:** Ensure `scikit-learn==1.6.1` is installed in `backend/.venv`.
* **Header shows `Offline`:** Verify FastAPI is running on `http://127.0.0.1:8000/health` and CORS allows `http://localhost:5173`.
* **HTTP 422 on CSV upload:** Ensure the CSV includes valid numeric columns (`LIMIT_BAL`, `PAY_0..PAY_6`, `BILL_AMT1..6`, `PAY_AMT1..6`) and at least 1 account row.
