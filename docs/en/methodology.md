# Methodology & Zero-Leakage Feature Engineering

1. **Semantic Mapping:** Maps `x1..x23` to official UCI column names (`LIMIT_BAL`, `PAY_0..PAY_6`, `BILL_AMT1..6`, `PAY_AMT1..6`).
2. **AR Behavioral Ratios:** Engineers 6 strictly historical features (`MAX_DELAY_MONTHS`, `AVG_DELAY_MONTHS`, `LATE_MONTHS_COUNT`, `UTILIZATION_RATIO`, `PAY_TO_BILL_RATIO`, `BILL_TREND`) → `29` features total.
3. **MD5 Deduplication + Stratified Split (70/15/15):** Removes `56` exact duplicates before splitting (`train: 20,960`, `val: 4,492`, `test: 4,492`, `cross_split_md5_overlap = 0`).
4. **Train-Only Robust Scaling:** `RobustScaler` fit strictly on `train`.
