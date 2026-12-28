# Scripts — Local CLI Utilities

* **`score_payment_delay.py`**: Utilitas CLI untuk menilai CSV portofolio AR (atau sampel bawaan) dan mengekspor antrean *proactive collections* terurut menggunakan ONNX CPU.

### Contoh Penggunaan (PowerShell)
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
cd ..
python scripts/score_payment_delay.py --threshold 0.26
python scripts/score_payment_delay.py --csv ar_portfolio.csv --out collection_queue.csv --json
```
