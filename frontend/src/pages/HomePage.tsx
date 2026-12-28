import { AlertCircle, Download, RotateCcw, Upload } from "lucide-react";
import { AccountDetailCard } from "../components/AccountDetailCard";
import { TreasuryHeader } from "../components/TreasuryHeader";
import { usePaymentDesk } from "../hooks/usePaymentDesk";

export function HomePage() {
  const {
    health,
    metrics,
    queueData,
    selected,
    setSelected,
    threshold,
    setThreshold,
    loading,
    error,
    reloadSamples,
    scoreCustom,
    uploadCsv,
  } = usePaymentDesk();

  function exportCsv() {
    if (!queueData) return;
    const header = "account_id,delay_probability,risk_tier,outstanding_bill,expected_delayed_exposure,collection_action";
    const rows = queueData.queue.map(
      (r) => `"${r.account_id}",${r.delay_probability},${r.risk_tier},${r.outstanding_bill},${r.expected_delayed_exposure},"${r.collection_action}"`
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ar_collections_queue_day76.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TreasuryHeader health={health} metrics={metrics} />

      <main className="mx-auto max-w-7xl space-y-5 px-5 py-6">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {/* KPI & Controls Strip */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 shadow-sm">
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <div>
              <span className="text-slate-400">Portfolio: </span>
              <strong className="font-mono text-slate-900">{queueData?.total_accounts ?? 0} accts</strong>
            </div>
            <div>
              <span className="text-slate-400">At-Risk Flagged: </span>
              <strong className="font-mono text-rose-600">{queueData?.flagged_accounts ?? 0}</strong>
            </div>
            <div>
              <span className="text-slate-400">Expected Delayed Exposure: </span>
              <strong className="font-mono text-teal-700">
                ${(queueData?.total_expected_exposure ?? 0).toLocaleString("en-US", { maximumFractionDigits: 0 })}
              </strong>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5">
              <span className="text-slate-500">Alert Threshold:</span>
              <input
                type="range"
                min={0.10}
                max={0.85}
                step={0.02}
                value={threshold}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  setThreshold(next);
                  reloadSamples(next);
                }}
                className="w-24 accent-teal-600"
              />
              <span className="w-10 font-mono font-bold text-teal-700">{(threshold * 100).toFixed(0)}%</span>
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={() => reloadSamples(threshold)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Sample Portfolio
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white hover:bg-teal-700">
              <Upload className="h-3.5 w-3.5" /> Upload AR CSV
              <input
                type="file"
                accept=".csv"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadCsv(f, threshold);
                }}
              />
            </label>

            <button
              type="button"
              disabled={!queueData}
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" /> Export Queue
            </button>
          </div>
        </section>

        {/* Split-Pane AR Collections Workspace */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Prioritized Proactive Collections Queue
              </span>
              <span className="font-mono text-[11px] text-slate-400">{queueData?.latency_ms ?? 0} ms</span>
            </div>
            <div className="max-h-[560px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 border-b border-slate-100 bg-slate-50 text-[11px] text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Account ID</th>
                    <th className="px-4 py-2.5 text-right">Delay Prob</th>
                    <th className="px-4 py-2.5 text-right">Bill Amt</th>
                    <th className="px-4 py-2.5 text-right">Exposure</th>
                    <th className="px-4 py-2.5">Tier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {queueData?.queue.map((item) => {
                    const active = selected?.account_id === item.account_id;
                    return (
                      <tr
                        key={item.account_id}
                        onClick={() => setSelected(item)}
                        className={`cursor-pointer transition ${active ? "bg-teal-50/70" : "hover:bg-slate-50"}`}
                      >
                        <td className="px-4 py-3 font-semibold text-slate-900">{item.account_id}</td>
                        <td className={`px-4 py-3 text-right font-bold ${item.decision === "payment_delay" ? "text-rose-600" : "text-emerald-600"}`}>
                          {(item.delay_probability * 100).toFixed(1)}%
                        </td>
                        <td className="px-4 py-3 text-right text-slate-600">
                          ${item.outstanding_bill.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-900">
                          ${item.expected_delayed_exposure.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              item.risk_tier === "CRITICAL_AR"
                                ? "bg-rose-100 text-rose-700"
                                : item.risk_tier === "ELEVATED_AR"
                                ? "bg-amber-100 text-amber-800"
                                : item.risk_tier === "WATCHLIST"
                                ? "bg-sky-100 text-sky-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {item.risk_tier}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5">
            <AccountDetailCard account={selected} threshold={threshold} loading={loading} onSimulate={scoreCustom} />
          </div>
        </section>
      </main>
    </div>
  );
}
