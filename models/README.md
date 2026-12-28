# Models Registry — Day 76 PaymentDelay Predictor

Direktori ini menyimpan artefak model terverifikasi hasil eksekusi Kaggle (`notebooks/day76_paymentdelay_predictor.ipynb`).

| File | Deskripsi | Peran di Produksi Lokal |
| :--- | :--- | :--- |
| `payment_delay_predictor.onnx` | Champion `gb_classifier` (`IR=10`, `Opset=17`, input `account_features` `[batch, 29]`) | **Aktif (ONNX Runtime CPU)** |
| `feature_scaler.joblib` | `RobustScaler` (train-only) + daftar 29 fitur & `optimal_threshold = 0.26` | **Aktif (Preprocessing)** |
| `sample_accounts.json` | 6 akun sampel (3 tepat waktu + 3 telat bayar) untuk demo AR Desk | **Aktif (Demo Samples)** |
| `model_metadata.json` | Metadata champion, metrik test, top-10 fitur, dan validasi ONNX | **Aktif (Metadata)** |
| `gb_classifier.joblib` | Checkpoint scikit-learn Gradient Boosting | Arsip eksperimen |
| `rf_classifier.joblib` | Checkpoint pembanding Random Forest | Arsip eksperimen |
| `logreg_balanced.joblib` | Checkpoint pembanding Logistic Regression | Arsip eksperimen |
| `mlp_pytorch.pt` | State dict pembanding PyTorch Weighted MLP | Arsip eksperimen |

## Verifikasi Integritas (SHA-256)
Seluruh checksum SHA-256 tercatat pada [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json) (`24/24` terverifikasi). Inferensi tanpa training ulang dijalankan melalui `backend/` atau `scripts/score_payment_delay.py`.
