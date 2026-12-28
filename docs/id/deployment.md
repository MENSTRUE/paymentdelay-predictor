# Panduan Deployment & Readiness Checklist

* **Konfigurasi (`.env.example`):** `HOST`, `PORT`, `CORS_ORIGINS`, `MODELS_DIR`, `REPORTS_DIR`, `DELAY_THRESHOLD=0.26`, `VITE_API_BASE_URL`.
* **Deployment Lokal:** `uvicorn app.main:app --host 0.0.0.0 --port 8000` (backend) dan `npm run build` → `frontend/dist/` (frontend).
* **Readiness Checklist Produksi (Belum Diimplementasikan):** Tambahkan HTTPS reverse proxy, autentikasi API/SSO, penyimpanan riwayat penagihan, dan konektor ERP.
