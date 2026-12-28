# Arsitektur Sistem & Kontrak API

* **Backend (`backend/app/`):** FastAPI modular (`routes` → `services` → `inference` → `ONNX Runtime CPU`).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS (Slate+Teal AR Collections Intelligence Desk).
* **Kontrak Utama:** `GET /api/v1/samples`, `POST /api/v1/score` (skor tunggal + *What-If Simulator*), dan `POST /api/v1/batch-csv` (maks. 5 MB / 1.000 akun).
