# Reports — Experiment Evidence & Audits

Seluruh file di direktori ini diekspor otomatis oleh `notebooks/day76_paymentdelay_predictor.ipynb`:
* `experiment_config.json`: Seed, hyperparameter, dan URL sumber hulu dataset.
* `auxiliary_sources_audit.json`: Audit ukuran, jumlah baris, dan kolom 3 file CSV input.
* `dataset_audit.json` & `split_summary.csv`: Jumlah akun unik dan rasio keterlambatan per split.
* `leakage_audit.json`: Bukti `cross_split_md5_overlap = 0` dan `56` duplikat dihapus sebelum split.
* `validation_comparison.csv` & `validation_selection.json`: Perbandingan 5 model/baseline dan penguncian champion `gb_classifier` (`thr = 0.26`).
* `test_metrics.json`, `test_per_class_metrics.csv`, `test_errors_top.csv`: Evaluasi held-out test (`n = 4.492`), metrik per kelas, dan 25 kesalahan teratas.
* `onnx_validation.json`: Paritas ONNX (`max_abs_diff = 1.79e-7`, `median_ms_cpu = 0.0172 ms`).
* `artifact_manifest.json`: Daftar checksum SHA-256 untuk 24 artefak.
