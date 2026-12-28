# Model Card — PaymentDelay Predictor (`gb_classifier` ONNX)

* **Intended Use:** Membantu tim *Accounts Receivable / Collections* memprioritaskan akun berisiko telat bayar untuk pengingat proaktif sebelum jatuh tempo.
* **Out-of-Scope Use:** Keputusan penolakan kredit hukum otomatis atau tindakan penagihan koersif tanpa tinjauan manusia.
* **Arsitektur:** `GradientBoostingClassifier` (`n_estimators=180`, `max_depth=4`, `learning_rate=0.05`), diekspor ke `models/payment_delay_predictor.onnx` (`IR=10`, `Opset=17`).
* **Performa Held-Out Test (`n = 4.492`):** ROC-AUC `0.7829` (95% CI `0.7666–0.7986`), PR-AUC `0.5522`, F1 `0.5466` pada threshold `0.26`.
