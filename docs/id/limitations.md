# Limitasi & Batasan Klaim

1. **Domain Historis Kartu Kredit:** Dilatih pada data kartu kredit Taiwan (2005); penerapan pada faktur B2B/SaaS memerlukan pelatihan ulang dengan fitur tagihan spesifik.
2. **Bukan Keputusan Kredit Legal:** Ditujukan untuk prioritisasi pengingat penagihan proaktif, bukan *auto-rejection* kredit.
3. **Kapasitas Batch Lokal:** Dibatasi 1.000 akun per permintaan CSV (`5 MB`) demi responsivitas lokal.
4. **Versi Scikit-Learn:** `models/feature_scaler.joblib` mensyaratkan `scikit-learn==1.6.1`.
