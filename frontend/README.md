# Frontend — PaymentDelay Predictor AR Collections Desk (React 18 + TypeScript + Tailwind CSS)

Antarmuka **Treasury / Accounts Receivable (AR) Collections Intelligence Desk** (tema *Slate + Teal*) yang terhubung langsung ke FastAPI Backend (`http://127.0.0.1:8000`).

## Fitur Utama
* **TreasuryHeader (`src/components/TreasuryHeader.tsx`):** Status live `ONNX · gb_classifier`, `ROC-AUC 0.7829`, `Test F1 0.5466`, dan `0.0172 ms` CPU.
* **Prioritized Proactive Collections Queue (`src/pages/HomePage.tsx`):** Tabel antrean AR terurut berdasarkan probabilitas keterlambatan & *Expected Delayed Exposure*, slider *Alert Threshold* (`10%–85%`), tombol **Sample Portfolio**, **Upload AR CSV**, dan **Export Queue CSV**.
* **AccountDetailCard (`src/components/AccountDetailCard.tsx`):** *6-Month Payment Behavior Timeline* (`M-1` hingga `M-6`), *Outstanding Bill* vs *Expected Delayed Exposure*, *Key Credit & Payment Drivers*, serta **Live What-If Collection Simulator**.

## Setup, Build & Run (PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
**Status Build Terverifikasi:** `tsc && vite build` lulus bersih dalam `2.00s`.
