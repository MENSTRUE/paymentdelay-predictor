# Dataset Provenance & Dataset Card

## Sumber Hulu Asli (100% Terverifikasi)
1. **Korpus Utama (`uci_credit_payment_default_42477.csv` — 30.000 baris, 29.944 unik):**
   * **URL Hulu:** https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients (UCI ID 350) & https://www.openml.org/d/42477 (OpenML #42477)
   * **Lisensi:** **CC BY 4.0**.
   * **Peran:** Training, validation, dan held-out test.
2. **Korpus Sekunder 1 (`uci_german_credit_31.csv` — 1.000 baris):**
   * **URL Hulu:** https://www.openml.org/d/31 (hulu: https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data)
   * **Lisensi:** **CC BY 4.0**. Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.
3. **Korpus Sekunder 2 (`give_me_some_credit_150k_openml_45020.csv` — 13.272 baris):**
   * **URL Hulu:** https://www.openml.org/d/45020
   * **Peran:** Diaudit pada `reports/auxiliary_sources_audit.json`, tidak dicampur ke training.

## Cara Memperoleh Kembali Dataset
Unduh dataset UCI Default of Credit Card Clients (atau OpenML #42477) dari tautan di atas, simpan sebagai `uci_credit_payment_default_42477.csv`, lalu letakkan di direktori input notebook (`day76_paymentdelay_predictor/`).
