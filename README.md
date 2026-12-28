# Day 76 — PaymentDelay Predictor: Invoice & Credit Payment Delay Risk Engine (ONNX CPU)

> **100 Days of Projects (Day 76/100)** · **Repository:** `https://github.com/MENSTRUE/paymentdelay-predictor`  
> **Dokumentasi Lengkap:** [Bahasa Indonesia (`docs/id/`)](docs/id/README.md) · [English (`docs/en/`)](docs/en/README.md)

[![ONNX Runtime](https://img.shields.io/badge/ONNX%20Runtime-CPU%20IR10%20Opset17-0d9488)](#7-model-artifacts-onnx-cpu--checksum)
[![Pytest](https://img.shields.io/badge/Backend%20Pytest-5%2F5%20Passed-10b981)](#9-instalasi-cara-menjalankan--pengujian-windows-powershell)
[![License: MIT](https://img.shields.io/badge/License-MIT-38bdf8)](LICENSE)

---

## 1. Identitas Proyek & Executive Summary

**PaymentDelay Predictor** adalah mesin prediksi probabilitas keterlambatan pembayaran tagihan/kredit (*payment delay / default*) dan prioritisasi *proactive collections* berbasis **ONNX Runtime CPU** (`0.0172 ms` median per akun), dilengkapi **FastAPI Backend**, **Accounts Receivable (AR) Collections Intelligence Desk (React/TypeScript)**, **5 automated tests (`pytest`)**, serta **CLI lokal**.

* **Masalah Nyata:** Keterlambatan pembayaran tagihan mengganggu arus kas bisnis (*Accounts Receivable*). Tim *collections / AR* perlu mengidentifikasi akun berisiko telat bayar **sebelum** jatuh tempo agar dapat melakukan pengingat proaktif atau menawarkan rencana cicilan secara terukur.
* **Champion Model:** `gb_classifier` (`GradientBoostingClassifier(n_estimators=180, max_depth=4, learning_rate=0.05)`) — dipilih murni pada split **Validation** (`ROC-AUC = 0.7838`, `PR-AUC = 0.5634`, `F1 = 0.5417` pada `optimal_threshold = 0.26`), mengungguli Random Forest (`0.7809`), PyTorch Weighted MLP (`0.7789`), Logistic Regression (`0.7527`), dan Majority Baseline (`0.5000`).
* **Held-Out Test (`n = 4.492` akun unik, `thr = 0.26`):** **ROC-AUC = `0.7829`** (95% Bootstrap CI `0.7666 – 0.7986`), **PR-AUC = `0.5522`**, **F1 (`payment_delay`) = `0.5466`** (Recall `59.01%`, Precision `50.91%`; `on_time`: F1 `85.79%`).
* **Zero-Leakage MD5 Audit:** Deduplikasi MD5 penuh atas 29 fitur perilaku bayar dilakukan **sebelum** *stratified split* 70/15/15 (`train: 20.960` | `val: 4.492` | `test: 4.492`, `56` duplikat dihapus, **`cross_split_md5_overlap = 0`**), serta `RobustScaler` di-`fit` eksklusif pada split `train`.
* **ONNX CPU Parity:** `models/payment_delay_predictor.onnx` (`IR=10`, `Opset=17`), `max_abs_diff = 1.79e-7` (`passed: true`), median latensi CPU **`0.0172 ms`**.

![PaymentDelay Predictor — AR Collections Intelligence Desk](assets/screenshots/Screenshot%202026-12-28%20131628.png)
*Tangkapan layar aktual aplikasi live (`http://localhost:5173`) terhubung ke FastAPI ONNX CPU (`http://127.0.0.1:8000`): portofolio 6 akun sampel dinilai dalam `1.124 ms` (`3` akun ditandai berisiko, total *Expected Delayed Exposure* `$45.774`), menampilkan akun teratas `AR-SAMPLE-004` (`77.8% CRITICAL_AR`, `P1 · Direct Collections Call + Payment Plan`, eksposur `$3.043`), *6-Month Payment Behavior Timeline* (`M-1 +2m`, `M-2 +2m`), *Key Credit & Payment Drivers*, serta *Live What-If Collection Simulator*.*

---

## 2. Problem Statement, Target Users & Objectives

### Real-World Problem Statement
Tim *Accounts Receivable (AR)* dan *Collections* sering baru bertindak setelah faktur atau tagihan melewati jatuh tempo (*reactive collections*), padahal biaya penagihan meningkat tajam seiring lamanya tunggakan. Dengan memprediksi probabilitas keterlambatan bulan berikutnya dari riwayat 6 bulan terakhir dan rasio pembayaran, tim dapat memfokuskan *outreach* pada akun dengan *Expected Delayed Exposure* terbesar.

### Target Users & Use Cases
1. **AR / Collections Specialist:** Meninjau *Prioritized Proactive Collections Queue*, memeriksa *6-Month Payment Behavior Timeline* (`M-1` hingga `M-6`), menguji skenario *Live What-If Collection Simulator*, dan mengekspor antrean CSV.
2. **Developer / FinOps Engineer:** Mengintegrasikan endpoint REST `/api/v1/score`, `/api/v1/batch-csv`, atau CLI `scripts/score_payment_delay.py` ke sistem ERP/billing tanpa GPU.
3. **Researcher / Reviewer:** Mengaudit pemetaan fitur semantik UCI, deduplikasi MD5 *zero-leakage*, kalibrasi threshold optimal pada validasi, dan paritas ONNX CPU (`1.79e-7`).

### Objectives, Scope & Non-Goals
* **In-Scope:** Prediksi probabilitas keterlambatan pembayaran dari 23 atribut asli UCI + 6 rasio perilaku bayar (`29` fitur total), *AR risk tiering* (`CRITICAL_AR / ELEVATED_AR / WATCHLIST / HEALTHY`), estimasi *Expected Delayed Exposure*, simulasi *what-if*, dan *batch CSV scoring* hingga 1.000 akun.
* **Non-Goals:** Bukan sistem pengiriman tagihan/SMS otomatis, bukan penentu keputusan kredit legal (*credit underwriting*), dan tidak menyimpan data finansial nasabah ke database.

---

## 3. Before–Now–Next & Status Implementasi

| Fase | Status | Ringkasan |
| :--- | :--- | :--- |
| **Before** | Selesai | Penagihan reaktif pasca-jatuh tempo; eksperimen di Kaggle membandingkan 5 model/baseline (`baseline_majority`, `logreg_balanced`, `rf_classifier`, `gb_classifier`, `mlp_pytorch`). |
| **Now** | **Terverifikasi** | Pipeline Kaggle zero-leakage selesai (`Test ROC-AUC 0.7829`, `PR-AUC 0.5522`, `F1 0.5466`), ONNX CPU tervalidasi (`0.0172 ms`), Backend FastAPI (`5/5 pytest passed`), AR Collections Desk Frontend (`npm run build` sukses + live screenshot), CLI lokal, dan dokumentasi bilingual lengkap. |
| **Next** | Direncanakan | Kalibrasi probabilitas (*Platt / Isotonic*), integrasi webhook ERP/Xero/QuickBooks, *aging bucket* (`30/60/90+ hari`), dan deployment container Docker. |

### Matriks Kematangan Fitur
* ✅ **Berjalan & Teruji:** Inferensi ONNX CPU (`samples`, `score`, `batch-csv`), perhitungan otomatis 6 rasio perilaku bayar, `GET /health`, `GET /api/v1/metrics`, UI Slate+Teal AR Collections Desk (Queue + 6-Month Timeline + What-If Simulator + Export CSV), `pytest` (5/5), `vite build`, CLI `scripts/score_payment_delay.py`.
* ⏳ **Belum Diuji di Lingkungan Produksi:** Adaptasi pada data faktur B2B non-kartu-kredit, *load testing* puluhan ribu akun simultan, dan deployment cloud publik.
* 📋 **Direncanakan:** Autentikasi API, log riwayat tindak lanjut penagihan, dan CI/CD GitHub Actions.

---

## 4. Arsitektur Sistem & Alur Inferensi

```mermaid
flowchart LR
  A[Account Billing & Payment History CSV] --> B[React + TS AR Collections Desk :5173]
  B -->|REST JSON / Multipart CSV| C[FastAPI Backend :8000]
  C --> D[29 Semantic & Ratio Features + RobustScaler]
  D --> E[ONNX Runtime CPU: payment_delay_predictor.onnx]
  E --> F[Delay Prob + Expected Exposure + Proactive AR Collection Queue]
```

Lihat juga diagram pipeline sumber di [`assets/diagrams/inference_pipeline.mmd`](assets/diagrams/inference_pipeline.mmd) dan detail arsitektur di [`docs/id/architecture.md`](docs/id/architecture.md).

---

## 5. Dataset Sources, Provenance & Audit (Sumber Hulu Asli)

Dataset mentah **tidak disimpan** di dalam repository Git ini sesuai standar kebersihan repo. Seluruh sumber hulu asli dapat diperoleh ulang langsung dari penyedia resminya:

| File Input | Peran | Sumber Hulu Asli | Lisensi | Volume |
| :--- | :--- | :--- | :--- | ---: |
| `uci_credit_payment_default_42477.csv` | **Korpus Utama** (Training / Validation / Test) | [UCI Machine Learning Repository: Default of Credit Card Clients (ID 350)](https://archive.ics.uci.edu/dataset/350/default+of+credit+card+clients) · [OpenML #42477](https://www.openml.org/d/42477) | **CC BY 4.0** | 30.000 baris (`29.944` unik pasca-MD5) |
| `uci_german_credit_31.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [OpenML #31 — German Credit](https://www.openml.org/d/31) (hulu: [UCI Statlog German Credit ID 144](https://archive.ics.uci.edu/dataset/144/statlog+german+credit+data)) | **CC BY 4.0** | 1.000 baris |
| `give_me_some_credit_150k_openml_45020.csv` | Korpus Sekunder Teraudit (`auxiliary_sources_audit.json`, tidak dicampur ke training) | [OpenML #45020 — Give Me Some Credit](https://www.openml.org/d/45020) | OpenML Public | 13.272 baris |

### Feature Engineering, Deduplikasi MD5 & Stratified Split (70/15/15)
* **Pemetaan Semantik & 6 Rasio Perilaku Bayar (Zero-Leakage):** Kolom `x1..x23` dipetakan ke nama resmi UCI (`LIMIT_BAL`, `PAY_0..PAY_6`, `BILL_AMT1..6`, `PAY_AMT1..6`), ditambah 6 fitur turunan ketat dari riwayat 6 bulan terakhir (`MAX_DELAY_MONTHS`, `AVG_DELAY_MONTHS`, `LATE_MONTHS_COUNT`, `UTILIZATION_RATIO`, `PAY_TO_BILL_RATIO`, `BILL_TREND`) → **`29` fitur**.
* **Zero-Leakage MD5 Deduplication + Stratified Split (`SEED = 42`):** `56` baris fitur duplikat dihapus sebelum split → **`29.944` akun unik** (`overall_delay_rate = 22.11%`):
  * `train`: **20.960** akun (`4.635` delay, `22.11%`)
  * `val`: **4.492** akun (`994` delay, `22.13%`)
  * `test`: **4.492** akun (`993` delay, `22.11%`)
  * **`cross_split_md5_overlap`: `0`** (`verified_disjoint: true` pada [`reports/leakage_audit.json`](reports/leakage_audit.json)).

![Dataset Overview](assets/plots/01_dataset_overview.png)
*Tingkat keterlambatan pembayaran (%) berdasarkan status pembayaran terakhir `PAY_0` (kiri) dan distribusi limit kredit antara akun tepat waktu vs telat bayar (kanan).*

---

## 6. Metodologi, Eksperimen & Evaluasi

### Perbandingan 5 Model & Baseline pada Validation Split (`n = 4.492` akun)
`RobustScaler` di-`fit` **hanya pada split `train`**. Champion dikunci murni pada **Validation ROC-AUC tertinggi** (tie-breaker: `pr_auc`), dengan *decision threshold* optimal dikalibrasi pada `val`.

| Model | Trainable | Val ROC-AUC | Val PR-AUC | Val F1 | Precision | Recall | Opt. Thr | Status |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`gb_classifier`** | Ya | **0.7838** | **0.5634** | 0.5417 | 0.5093 | **0.5785** | **0.26** | **Champion (Locked on Val)** |
| `rf_classifier` | Ya | 0.7809 | 0.5627 | **0.5435** | **0.5233** | 0.5654 | 0.48 | Pembanding Tree |
| `mlp_pytorch` | Ya | 0.7789 | 0.5537 | 0.5300 | 0.5027 | 0.5604 | 0.54 | Pembanding Neural |
| `logreg_balanced` | Ya | 0.7527 | 0.5122 | 0.5225 | 0.4982 | 0.5493 | 0.58 | Pembanding Linear |
| `baseline_majority` | Tidak | 0.5000 | 0.2213 | 0.0000 | 0.0000 | 0.0000 | 0.50 | Baseline Mayoritas |

![Learning Curves and Validation Comparison](assets/plots/02_learning_curves.png)
*Kurva training loss `mlp_pytorch` selama 24 epoch (kiri) dan perbandingan Validation ROC-AUC lintas 5 model/baseline (kanan).*

### Hasil Final Held-Out Test (`n = 4.492` akun, `thr = 0.26`, dievaluasi satu kali)
* **ROC-AUC:** **`0.7829`** (95% Bootstrap CI: `0.7666 – 0.7986`)
* **PR-AUC:** **`0.5522`** | **F1 (`payment_delay`):** **`0.5466`**
* **Per-Kelas (`reports/test_per_class_metrics.csv`):**
  * `on_time` (`n = 3.499`): Precision `0.8782`, Recall `0.8385`, F1 `0.8579`
  * `payment_delay` (`n = 993`): Precision `0.5091`, Recall `0.5901`, F1 `0.5466`

![Held-Out Test Confusion Matrix and Top Payment Delay Drivers](assets/plots/03_test_evaluation.png)
*Confusion matrix held-out test pada threshold optimal `0.26` (kiri) dan Top-10 faktor pendorong risiko keterlambatan pembayaran pada `gb_classifier` (kanan).*

---

## 7. Model Artifacts, ONNX CPU & Checksum

Seluruh artefak tersimpan di `models/` & `reports/` dengan verifikasi SHA-256 pada [`reports/artifact_manifest.json`](reports/artifact_manifest.json) (**`24/24` artefak terverifikasi 100%**).

* **Model ONNX:** `models/payment_delay_predictor.onnx` (`IR=10`, `Opset=17`, input `account_features` `float32[batch, 29]`).
* **Scaler & Metadata:** `models/feature_scaler.joblib` (`RobustScaler`, memerlukan `scikit-learn==1.6.1`), `models/sample_accounts.json` (6 akun sampel: 3 tepat waktu + 3 telat bayar), `models/model_metadata.json`.
* **Validasi Paritas ONNX (`reports/onnx_validation.json`):** `max_abs_diff = 1.7881e-7` (`passed: true`), median latensi CPU **`0.0172 ms`**.

---

## 8. Struktur Repository Aktual

```text
paymentdelay-predictor/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day76_paymentdelay_predictor.ipynb
├── models/
│   ├── README.md
│   ├── payment_delay_predictor.onnx
│   ├── feature_scaler.joblib
│   ├── gb_classifier.joblib
│   ├── rf_classifier.joblib
│   ├── logreg_balanced.joblib
│   ├── mlp_pytorch.pt
│   ├── sample_accounts.json
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json
│   ├── auxiliary_sources_audit.json
│   ├── dataset_audit.json
│   ├── experiment_config.json
│   ├── history_mlp_pytorch.csv
│   ├── leakage_audit.json
│   ├── onnx_validation.json
│   ├── split_summary.csv
│   ├── test_errors_top.csv
│   ├── test_metrics.json
│   ├── test_per_class_metrics.csv
│   ├── validation_comparison.csv
│   └── validation_selection.json
├── assets/
│   ├── README.md
│   ├── plots/ (01_dataset_overview.png, 02_learning_curves.png, 03_test_evaluation.png)
│   ├── diagrams/ (inference_pipeline.mmd)
│   ├── screenshots/ (Screenshot 2026-12-28 131628.png)
│   └── examples/ (.gitkeep)
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── pytest.ini
│   ├── app/ (main.py, api/routes/, core/, inference/, schemas/, services/)
│   └── tests/test_api.py
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (components/, pages/, hooks/, services/, types/, styles/)
├── scripts/
│   ├── README.md
│   └── score_payment_delay.py
└── docs/
    ├── README.md
    ├── id/ (11 dokumen lengkap Bahasa Indonesia)
    └── en/ (11 dokumen lengkap English)
```

---

## 9. Instalasi, Cara Menjalankan & Pengujian (Windows PowerShell)

### Prasyarat
* Python **3.11** (teruji di Python 3.11.9) + `pip`
* Node.js **18+** & `npm`
* Tidak memerlukan GPU (100% CPU).

### Setup & Jalankan Tanpa Training Ulang
```powershell
git clone https://github.com/MENSTRUE/paymentdelay-predictor.git
cd paymentdelay-predictor

# 1. Backend Setup & Pytest (5/5 tests)
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v

# 2. Jalankan Backend API (Terminal 1)
uvicorn app.main:app --reload --port 8000
```

```powershell
# 3. Frontend Setup & Dev Server (Terminal 2)
cd frontend
npm install
npm run build
npm run dev
```

### Prioritisasi Koleksi AR via CLI (Tanpa Menjalankan Server)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/score_payment_delay.py --threshold 0.26
python scripts/score_payment_delay.py --csv ar_portfolio.csv --out collection_queue.csv --threshold 0.26
```

---

## 10. Claim Boundaries, Known Limitations & Security

* **Domain Kartu Kredit Historis (Taiwan, 2005):** Model dilatih pada dataset UCI Default of Credit Card Clients (`n = 29.944` unik). Penerapan pada faktur B2B, SaaS, atau kredit konsumen wilayah lain memerlukan penyesuaian fitur dan pelatihan ulang.
* **Proactive Reminder, Bukan Keputusan Kredit Hukum:** Output ditujukan untuk memprioritaskan pengingat penagihan proaktif, bukan dasar penolakan kredit otomatis atau tindakan hukum.
* **Prototipe Penelitian & Privasi:** Prototipe siap demo lokal (belum ada autentikasi API atau database). CSV akun diproses 100% di memori CPU lokal dan tidak disimpan ke disk.

---

## 11. Navigasi Dokumentasi Lengkap & Lisensi

* **Panduan Agent:** [`AGENTS.md`](AGENTS.md) · [`backend/AGENTS.md`](backend/AGENTS.md) · [`frontend/AGENTS.md`](frontend/AGENTS.md)
* **Dokumentasi Komponen:** [`backend/README.md`](backend/README.md) · [`frontend/README.md`](frontend/README.md) · [`models/README.md`](models/README.md) · [`notebooks/README.md`](notebooks/README.md) · [`reports/README.md`](reports/README.md) · [`assets/README.md`](assets/README.md) · [`scripts/README.md`](scripts/README.md)
* **Dokumentasi Teknis Mendalam:** [`docs/id/README.md`](docs/id/README.md) (Bahasa Indonesia) · [`docs/en/README.md`](docs/en/README.md) (English)
* **Lisensi:** Kode proyek dirilis di bawah **[MIT License](LICENSE)**. Dataset hulu UCI Default of Credit Card Clients & German Credit berlisensi **CC BY 4.0**.
