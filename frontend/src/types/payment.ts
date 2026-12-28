export interface RiskFactor {
  feature: string;
  value: number;
  impact_note: string;
}

export interface AccountScore {
  account_id: string;
  delay_probability: number;
  decision: "payment_delay" | "on_time";
  risk_tier: "CRITICAL_AR" | "ELEVATED_AR" | "WATCHLIST" | "HEALTHY";
  collection_action: string;
  outstanding_bill: number;
  expected_delayed_exposure: number;
  utilization_ratio: number;
  pay_to_bill_ratio: number;
  late_months_count: number;
  threshold: number;
  risk_factors: RiskFactor[];
  payment_history: number[];
  raw_account: Record<string, number>;
  true_label?: number | null;
  latency_ms: number;
}

export interface CollectionQueueResponse {
  total_accounts: number;
  flagged_accounts: number;
  critical_accounts: number;
  total_outstanding_bill: number;
  total_expected_exposure: number;
  threshold: number;
  queue: AccountScore[];
  latency_ms: number;
}

export interface HealthResponse {
  status: string;
  onnx_ready: boolean;
  champion_model: string;
  input_name: string;
  n_features: number;
  optimal_threshold: number;
}

export interface MetricsPayload {
  test_metrics?: {
    test_metrics?: { roc_auc?: number; pr_auc?: number; f1?: number };
  };
  onnx_validation?: {
    median_ms_cpu?: number;
  };
}
