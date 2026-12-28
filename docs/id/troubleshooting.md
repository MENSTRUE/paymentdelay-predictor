# Troubleshooting

* **Error saat load `feature_scaler.joblib`:** Pastikan menggunakan `scikit-learn==1.6.1` di `backend/.venv`.
* **Status `Offline` di Header Frontend:** Pastikan backend aktif di `http://127.0.0.1:8000/health` dan `CORS_ORIGINS` mengizinkan `http://localhost:5173`.
* **Error `422` saat upload CSV:** Pastikan CSV memiliki header valid (`LIMIT_BAL`, `PAY_0..PAY_6`, `BILL_AMT1..6`, `PAY_AMT1..6`) dan minimal 1 baris akun.
