# Metodologi & Feature Engineering Zero-Leakage

1. **Pemetaan Semantik:** Mengubah `x1..x23` ke nama resmi UCI (`LIMIT_BAL`, `PAY_0..PAY_6`, `BILL_AMT1..6`, `PAY_AMT1..6`).
2. **Feature Engineering Domain AR:** Menambahkan 6 rasio perilaku bayar ketat dari riwayat 6 bulan terakhir (`MAX_DELAY_MONTHS`, `AVG_DELAY_MONTHS`, `LATE_MONTHS_COUNT`, `UTILIZATION_RATIO`, `PAY_TO_BILL_RATIO`, `BILL_TREND`) → total `29` fitur.
3. **Deduplikasi MD5 + Stratified Split (70/15/15):** `56` duplikat persis dibuang sebelum split (`train: 20.960`, `val: 4.492`, `test: 4.492`, `cross_split_md5_overlap = 0`).
4. **Train-Only Robust Scaling:** `RobustScaler` di-`fit` eksklusif pada split `train` untuk menahan *outlier* nominal tagihan besar.
