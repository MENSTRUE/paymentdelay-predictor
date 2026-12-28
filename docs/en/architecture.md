# System Architecture & API Contracts

* **Backend (`backend/app/`):** Modular FastAPI service (`routes` → `services` → `inference` → `ONNX Runtime CPU`).
* **Frontend (`frontend/src/`):** React 18 + TypeScript + Tailwind CSS Slate+Teal AR Collections Intelligence Desk.
* **Core Endpoints:** `GET /health`, `GET /api/v1/metrics`, `GET /api/v1/samples`, `POST /api/v1/score`, and `POST /api/v1/batch-csv`.
