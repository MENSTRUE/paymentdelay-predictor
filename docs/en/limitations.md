# Limitations & Claim Boundaries

1. **Historical Credit Card Domain:** Trained on 2005 Taiwan credit card records; B2B/SaaS invoicing requires domain retraining.
2. **Not for Legal Credit Decisions:** Intended strictly for proactive reminder prioritization, not automated credit denials.
3. **Batch Scale:** Capped at 1,000 rows per CSV request (`5 MB`) in this local prototype.
4. **Scikit-Learn Pinning:** `models/feature_scaler.joblib` requires `scikit-learn==1.6.1`.
