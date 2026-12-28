# Backend — PaymentDelay Predictor (FastAPI + ONNX Runtime CPU)

Backend modular berbasis **FastAPI** untuk menjalankan inferensi probabilitas keterlambatan pembayaran menggunakan `models/payment_delay_predictor.onnx` (`CPUExecutionProvider`) dan `models/feature_scaler.joblib`.

## Struktur Modul
* `app/main.py`: Inisialisasi FastAPI, CORS, dan *lifespan* untuk memuat `PaymentDelayEngine`.
* `app/core/config.py`: Konfigurasi berbasis `pydantic-settings` (membaca `.env`).
* `app/inference/engine.py`: Perhitungan otomatis 6 rasio perilaku bayar (`29` fitur), `RobustScaler`, inferensi ONNX CPU, *AR risk tiering*, dan perhitungan *Expected Delayed Exposure*.
* `app/services/payment_service.py`: Parsing CSV portofolio AR (hingga 1.000 akun), penilaian sampel uji, dan pembacaan metrik laporan.
* `app/api/routes/health.py`: `GET /health` dan `GET /api/v1/metrics`.
* `app/api/routes/payment.py`: `GET /api/v1/samples`, `POST /api/v1/score`, dan `POST /api/v1/batch-csv`.
* `app/schemas/payment.py`: Kontrak skema Pydantic v2.

## API Endpoints
| Method | Path | Deskripsi |
| :--- | :--- | :--- |
| `GET` | `/health` | Status kesiapan ONNX, nama champion (`gb_classifier`), jumlah fitur (`29`), dan threshold optimal (`0.26`). |
| `GET` | `/api/v1/metrics` | Mengembalikan JSON asli dari `reports/` (`test_metrics`, `leakage_audit`, `onnx_validation`, dll.). |
| `GET` | `/api/v1/samples` | Menilai 6 akun sampel dari `models/sample_accounts.json` dengan parameter `?threshold=`. |
| `POST` | `/api/v1/score` | Menilai 1 akun (termasuk simulasi *what-if*) + 6-Month Timeline + Risk Factors. |
| `POST` | `/api/v1/batch-csv` | Upload multipart `.csv` (maks. 5 MB, 1.000 baris) untuk menghasilkan antrean koleksi AR terurut. |

## Setup, Run & Testing (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m pytest -v
uvicorn app.main:app --reload --port 8000
```
**Status Pengujian Terverifikasi:** `5 passed in 6.40s` (Python 3.11.9, Windows).
