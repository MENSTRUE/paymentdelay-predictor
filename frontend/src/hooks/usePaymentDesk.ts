import { useEffect, useState } from "react";
import { fetchHealth, fetchMetrics, fetchSampleQueue, scoreAccountApi, uploadCsvApi } from "../services/api";
import type { AccountScore, CollectionQueueResponse, HealthResponse, MetricsPayload } from "../types/payment";

export function usePaymentDesk() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [metrics, setMetrics] = useState<MetricsPayload | null>(null);
  const [queueData, setQueueData] = useState<CollectionQueueResponse | null>(null);
  const [selected, setSelected] = useState<AccountScore | null>(null);
  const [threshold, setThreshold] = useState(0.26);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchHealth(), fetchMetrics()])
      .then(([h, m]) => {
        setHealth(h);
        setMetrics(m);
        const thr = h.optimal_threshold ?? 0.26;
        setThreshold(thr);
        return fetchSampleQueue(thr);
      })
      .then((q) => {
        setQueueData(q);
        if (q.queue.length > 0) setSelected(q.queue[0]);
      })
      .catch(() => setHealth(null));
  }, []);

  async function reloadSamples(thr: number) {
    setLoading(true);
    setError(null);
    try {
      const q = await fetchSampleQueue(thr);
      setQueueData(q);
      if (q.queue.length > 0) setSelected(q.queue[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load samples");
    } finally {
      setLoading(false);
    }
  }

  async function scoreCustom(account: Record<string, number | string>, thr: number) {
    setLoading(true);
    setError(null);
    try {
      const res = await scoreAccountApi(account, thr);
      setSelected(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to score account");
    } finally {
      setLoading(false);
    }
  }

  async function uploadCsv(file: File, thr: number) {
    setLoading(true);
    setError(null);
    try {
      const q = await uploadCsvApi(file, thr);
      setQueueData(q);
      if (q.queue.length > 0) setSelected(q.queue[0]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "CSV upload failed");
    } finally {
      setLoading(false);
    }
  }

  return {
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
  };
}
