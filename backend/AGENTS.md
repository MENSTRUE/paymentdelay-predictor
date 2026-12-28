# backend/AGENTS.md

* Pertahankan `scikit-learn==1.6.1` agar kompatibel dengan `models/feature_scaler.joblib`.
* Pastikan 6 fitur turunan (`MAX_DELAY_MONTHS`, `AVG_DELAY_MONTHS`, `LATE_MONTHS_COUNT`, `UTILIZATION_RATIO`, `PAY_TO_BILL_RATIO`, `BILL_TREND`) dihitung identik dengan `notebooks/day76_paymentdelay_predictor.ipynb`.
* Jalankan `python -m pytest -v` sebelum commit.
