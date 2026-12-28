# Held-Out Test Evaluation & Error Analysis

* **Test Set:** `4,492` unique accounts (`3,499` on-time / `993` payment delay, `22.11%`).
* **Metrics:** ROC-AUC `0.7829` (95% CI `0.7666–0.7986`), PR-AUC `0.5522`, F1 `0.5466`.
* **Per-Class:** `on_time` (F1 `0.8579`) and `payment_delay` (Precision `50.91%`, Recall `59.01%`, F1 `54.66%`).
* **ONNX CPU Parity:** `max_abs_diff = 1.79e-7`, median CPU latency **`0.0172 ms`**.
