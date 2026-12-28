# Notebooks — Day 76 PaymentDelay Predictor

* **`day76_paymentdelay_predictor.ipynb`**: Notebook eksperimen lengkap yang dijalankan di Kaggle (Python 3.13.16, PyTorch 2.11.0+cu130, `SEED=42`).
* **Alur Eksekusi:**
  1. Audit 3 file dataset (`uci_credit_payment_default_42477.csv`, `uci_german_credit_31.csv`, `give_me_some_credit_150k_openml_45020.csv`).
  2. Pemetaan semantik `x1..x23` → nama resmi UCI + 6 rasio perilaku bayar (`29` fitur), deduplikasi MD5 (`29.944` akun unik), dan *stratified split* 70/15/15 (`0` overlap).
  3. `RobustScaler` train-only & perbandingan 5 model/baseline pada `val`, penguncian champion `gb_classifier` (`thr = 0.26`).
  4. Evaluasi held-out test (`n=4.492`, ROC-AUC `0.7829`, PR-AUC `0.5522`, F1 `0.5466`), ekspor ONNX CPU (`0.0172 ms`, `1.79e-7`), dan pembuatan `day76_paymentdelay_predictor_artifacts.zip`.
