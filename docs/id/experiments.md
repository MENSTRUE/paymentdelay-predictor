# Desain Eksperimen & Pemilihan Champion

Lima model/baseline dibandingkan pada split **Validation (`n = 4.492`)** dengan penguncian **ROC-AUC tertinggi** (tie-breaker: `pr_auc`):

| Model | Val ROC-AUC | Val PR-AUC | Val F1 | Precision | Recall | Opt. Thr |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`gb_classifier`** | **0.7838** | **0.5634** | 0.5417 | 0.5093 | **0.5785** | **0.26** |
| `rf_classifier` | 0.7809 | 0.5627 | **0.5435** | **0.5233** | 0.5654 | 0.48 |
| `mlp_pytorch` | 0.7789 | 0.5537 | 0.5300 | 0.5027 | 0.5604 | 0.54 |
| `logreg_balanced` | 0.7527 | 0.5122 | 0.5225 | 0.4982 | 0.5493 | 0.58 |
| `baseline_majority` | 0.5000 | 0.2213 | 0.0000 | 0.0000 | 0.0000 | 0.50 |

**Alasan Pemilihan:** `gb_classifier` meraih ROC-AUC (`0.7838`) dan PR-AUC (`0.5634`) tertinggi pada validasi, dengan paritas ONNX CPU `1.79e-7` dan latensi `0.0172 ms`.
