# Reproducibility, Backup & Disaster Recovery

## Verifikasi Integritas Artefak (SHA-256)
```powershell
python -c "import hashlib, json; from pathlib import Path; m=json.loads(Path('reports/artifact_manifest.json').read_text()); assert all(hashlib.sha256(Path(i['path']).read_bytes()).hexdigest()==i['sha256'] for i in m); print('ALL OK:', len(m))"
```

## Backup & Disaster Recovery
* **Backup Utama:** Repository GitHub `https://github.com/MENSTRUE/paymentdelay-predictor.git` menyimpan kode, notebook, model ONNX, `feature_scaler.joblib`, dan seluruh laporan audit.
* **Pemulihan Cepat (Tanpa Training Ulang):** `git clone`, buat `.venv` Python 3.11 di `backend/`, `pip install -r requirements.txt`, lalu jalankan `uvicorn` + `npm run dev`.
* **Pemulihan Penuh:** Unduh ulang UCI Default of Credit Card Clients dari tautan pada `dataset_provenance.md` dan jalankan ulang `notebooks/day76_paymentdelay_predictor.ipynb` (`SEED=42`).
