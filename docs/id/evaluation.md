# Evaluasi Held-Out Test & Error Analysis

* **Test Set:** `4.492` akun unik (`3.499` tepat waktu / `993` telat bayar, `22.11%`).
* **Metrik Agregat:** ROC-AUC `0.7829` (95% CI `0.7666–0.7986`), PR-AUC `0.5522`, F1 `0.5466`.
* **Per-Kelas:** `on_time` (Precision `87.82%`, Recall `83.85%`, F1 `85.79%`) dan `payment_delay` (Precision `50.91%`, Recall `59.01%`, F1 `54.66%`).
* **ONNX CPU Parity:** `max_abs_diff = 1.79e-7`, median latensi **`0.0172 ms`**.
