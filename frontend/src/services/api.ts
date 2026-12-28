import type { AccountScore, CollectionQueueResponse, HealthResponse, MetricsPayload } from "../types/payment";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export async function fetchHealth(): Promise<HealthResponse> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health failed (${res.status})`);
  return res.json();
}

export async function fetchMetrics(): Promise<MetricsPayload> {
  const res = await fetch(`${API_BASE}/api/v1/metrics`);
  if (!res.ok) throw new Error(`Metrics failed (${res.status})`);
  return res.json();
}

export async function fetchSampleQueue(threshold: number): Promise<CollectionQueueResponse> {
  const res = await fetch(`${API_BASE}/api/v1/samples?threshold=${threshold}`);
  if (!res.ok) throw new Error(`Samples failed (${res.status})`);
  return res.json();
}

export async function scoreAccountApi(
  account: Record<string, number | string>,
  threshold: number
): Promise<AccountScore> {
  const res = await fetch(`${API_BASE}/api/v1/score`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ account, threshold }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Score failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

export async function uploadCsvApi(file: File, threshold: number): Promise<CollectionQueueResponse> {
  const form = new FormData();
  form.append("file", file);
  form.append("threshold", String(threshold));
  const res = await fetch(`${API_BASE}/api/v1/batch-csv`, { method: "POST", body: form });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "CSV scoring failed" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}
