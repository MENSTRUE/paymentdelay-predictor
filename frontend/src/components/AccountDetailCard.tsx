import { useEffect, useState } from "react";
import { RefreshCw, ShieldAlert, Sliders } from "lucide-react";
import type { AccountScore } from "../types/payment";

interface Props {
  account: AccountScore | null;
  threshold: number;
  loading: boolean;
  onSimulate: (acc: Record<string, number | string>, threshold: number) => void;
}

const MONTHS = ["M-1", "M-2", "M-3", "M-4", "M-5", "M-6"];

export function AccountDetailCard({ account, threshold, loading, onSimulate }: Props) {
  const [limitBal, setLimitBal] = useState(50000);
  const [pay0, setPay0] = useState(0);
  const [bill1, setBill1] = useState(18500);
  const [payAmt1, setPayAmt1] = useState(1500);

  useEffect(() => {
    if (account) {
      setLimitBal(Math.round(account.raw_account.LIMIT_BAL ?? 50000));
      setPay0(Math.round(account.raw_account.PAY_0 ?? 0));
      setBill1(Math.round(account.raw_account.BILL_AMT1 ?? 0));
      setPayAmt1(Math.round(account.raw_account.PAY_AMT1 ?? 0));
    }
  }, [account?.account_id]);

  if (!account) {
    return (
      <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-xs text-slate-400">
        Select an account from the AR Collections Queue to inspect payment timeline &amp; risk drivers.
      </div>
    );
  }

  function runWhatIf() {
    if (!account) return;
    const payload: Record<string, number | string> = {
      ...account.raw_account,
      account_id: account.account_id,
      LIMIT_BAL: limitBal,
      PAY_0: pay0,
      BILL_AMT1: bill1,
      PAY_AMT1: payAmt1,
    };
    onSimulate(payload, threshold);
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-900">{account.account_id}</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                account.risk_tier === "CRITICAL_AR"
                  ? "bg-rose-100 text-rose-700"
                  : account.risk_tier === "ELEVATED_AR"
                  ? "bg-amber-100 text-amber-800"
                  : account.risk_tier === "WATCHLIST"
                  ? "bg-sky-100 text-sky-700"
                  : "bg-emerald-100 text-emerald-700"
              }`}
            >
              {account.risk_tier}
            </span>
          </div>
          <div className="mt-1 text-xs font-medium text-slate-600">{account.collection_action}</div>
        </div>
        <div className="text-right font-mono">
          <div className={`text-2xl font-extrabold ${account.decision === "payment_delay" ? "text-rose-600" : "text-emerald-600"}`}>
            {(account.delay_probability * 100).toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-400">Delay Prob · {account.latency_ms} ms</div>
        </div>
      </div>

      {/* Exposure Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Outstanding Bill</div>
          <div className="mt-0.5 font-mono text-base font-bold text-slate-900">
            ${account.outstanding_bill.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
        </div>
        <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-500">Expected Delayed Exposure</div>
          <div className="mt-0.5 font-mono text-base font-bold text-rose-700">
            ${account.expected_delayed_exposure.toLocaleString("en-US", { maximumFractionDigits: 0 })}
          </div>
        </div>
      </div>

      {/* 6-Month Payment Status Strip */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">6-Month Payment Behavior Timeline</div>
        <div className="grid grid-cols-6 gap-1.5 text-center font-mono text-xs">
          {account.payment_history.map((val, idx) => (
            <div
              key={MONTHS[idx]}
              className={`rounded-lg border py-2 ${
                val > 0
                  ? "border-rose-200 bg-rose-50 text-rose-700 font-bold"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              <div className="text-[9px] text-slate-400">{MONTHS[idx]}</div>
              <div>{val > 0 ? `+${val}m` : val === 0 ? "OK" : "Paid"}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Key Risk Factors */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          <ShieldAlert className="h-3.5 w-3.5 text-teal-600" /> Key Credit &amp; Payment Drivers
        </div>
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60 px-3 text-xs">
          {account.risk_factors.map((f) => (
            <div key={f.feature} className="flex items-center justify-between py-2">
              <span className="font-medium text-slate-700">{f.feature}</span>
              <span className="font-mono text-slate-500">{f.impact_note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* What-If Simulator */}
      <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-800">
          <Sliders className="h-3.5 w-3.5" /> Live What-If Collection Simulator
        </div>
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Latest Status (PAY_0)</span>
            <input
              type="number"
              min={-2}
              max={6}
              value={pay0}
              onChange={(e) => setPay0(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Credit Limit ($)</span>
            <input
              type="number"
              step={5000}
              value={limitBal}
              onChange={(e) => setLimitBal(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Current Bill ($)</span>
            <input
              type="number"
              step={1000}
              value={bill1}
              onChange={(e) => setBill1(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
          </label>
          <label className="space-y-1">
            <span className="text-[10px] text-slate-500">Latest Payment ($)</span>
            <input
              type="number"
              step={500}
              value={payAmt1}
              onChange={(e) => setPayAmt1(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-900"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={runWhatIf}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Re-Score Account (ONNX CPU)
        </button>
      </div>
    </div>
  );
}
