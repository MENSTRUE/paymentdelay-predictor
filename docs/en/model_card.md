# Model Card — PaymentDelay Predictor (`gb_classifier` ONNX)

* **Intended Use:** Assist Accounts Receivable and Collections teams in prioritizing at-risk accounts for proactive pre-due reminders.
* **Out-of-Scope Use:** Automated credit underwriting rejections or legal collections without human review.
* **Architecture:** `GradientBoostingClassifier` (`n_estimators=180`, `max_depth=4`, `learning_rate=0.05`), exported to `models/payment_delay_predictor.onnx` (`IR=10`, `Opset=17`).
* **Held-Out Test (`n = 4,492`):** ROC-AUC `0.7829` (95% CI `0.7666–0.7986`), PR-AUC `0.5522`, F1 `0.5466` at threshold `0.26`.
