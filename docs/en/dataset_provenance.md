# Dataset Provenance & Dataset Card

## Verified Upstream Sources
1. **Primary Corpus (`uci_credit_payment_default_42477.csv` — 30,000 rows, 29,944 unique):**
   * **Upstream URL:** https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients (UCI ID 350) & https://www.openml.org/d/42477 (OpenML #42477)
   * **License:** **CC BY 4.0**.
2. **Secondary Audited Source 1 (`uci_german_credit_31.csv` — 1,000 rows):**
   * **Upstream URL:** https://www.openml.org/d/31 (upstream: https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data) · **CC BY 4.0**.
3. **Secondary Audited Source 2 (`give_me_some_credit_150k_openml_45020.csv` — 13,272 rows):**
   * **Upstream URL:** https://www.openml.org/d/45020.

Secondary datasets are audited in `reports/auxiliary_sources_audit.json` and excluded from training.
