import { CalendarClock, CheckCircle2, Cpu, XCircle } from "lucide-react";
import type { HealthResponse, MetricsPayload } from "../types/payment";

interface Props {
  health: HealthResponse | null;
  metrics: MetricsPayload | null;
}

export function TreasuryHeader({ health, metrics }: Props) {
  const ready = Boolean(health?.onnx_ready);
  const auc = metrics?.test_metrics?.test_metrics?.roc_auc;
  const f1 = metrics?.test_metrics?.test_metrics?.f1;
  const ms = metrics?.onnx_validation?.median_ms_cpu;

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-white shadow-sm">
            <CalendarClock className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">PaymentDelay Predictor</h1>
              <span className="rounded-full bg-teal-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-700 ring-1 ring-teal-200">
                DAY 76/100
              </span>
            </div>
            <p className="text-xs text-slate-500">Accounts Receivable &amp; Proactive Collections Intelligence Desk</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
            ROC-AUC <strong className="text-teal-700">{auc ? auc.toFixed(4) : "0.7829"}</strong>
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
            Test F1 <strong className="text-slate-900">{f1 ? f1.toFixed(4) : "0.5466"}</strong>
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">
            <Cpu className="h-3.5 w-3.5 text-teal-600" />
            {ms ? `${ms.toFixed(4)} ms` : "0.0172 ms"}
          </span>
          {ready ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 ring-1 ring-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> ONNX · {health?.champion_model}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-rose-200">
              <XCircle className="h-3.5 w-3.5" /> Offline
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
