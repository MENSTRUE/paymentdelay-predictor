from typing import Literal, Optional
from pydantic import BaseModel, Field


class AccountProfile(BaseModel):
    account_id: Optional[str] = Field(default="AR-ACCT-001", max_length=64)
    LIMIT_BAL: float = Field(default=50000.0, ge=0.0)
    SEX: float = Field(default=2.0)
    EDUCATION: float = Field(default=2.0)
    MARRIAGE: float = Field(default=1.0)
    AGE: float = Field(default=34.0, ge=18.0, le=100.0)
    PAY_0: float = Field(default=0.0, ge=-2.0, le=8.0)
    PAY_2: float = Field(default=0.0, ge=-2.0, le=8.0)
    PAY_3: float = Field(default=0.0, ge=-2.0, le=8.0)
    PAY_4: float = Field(default=0.0, ge=-2.0, le=8.0)
    PAY_5: float = Field(default=0.0, ge=-2.0, le=8.0)
    PAY_6: float = Field(default=0.0, ge=-2.0, le=8.0)
    BILL_AMT1: float = Field(default=18500.0)
    BILL_AMT2: float = Field(default=17200.0)
    BILL_AMT3: float = Field(default=16800.0)
    BILL_AMT4: float = Field(default=15000.0)
    BILL_AMT5: float = Field(default=14200.0)
    BILL_AMT6: float = Field(default=13500.0)
    PAY_AMT1: float = Field(default=1500.0, ge=0.0)
    PAY_AMT2: float = Field(default=1500.0, ge=0.0)
    PAY_AMT3: float = Field(default=1200.0, ge=0.0)
    PAY_AMT4: float = Field(default=1200.0, ge=0.0)
    PAY_AMT5: float = Field(default=1000.0, ge=0.0)
    PAY_AMT6: float = Field(default=1000.0, ge=0.0)


class ScoreRequest(BaseModel):
    account: AccountProfile
    threshold: Optional[float] = Field(default=None, ge=0.10, le=0.90)


class RiskFactor(BaseModel):
    feature: str
    value: float
    impact_note: str


class AccountScore(BaseModel):
    account_id: str
    delay_probability: float
    decision: Literal["payment_delay", "on_time"]
    risk_tier: Literal["CRITICAL_AR", "ELEVATED_AR", "WATCHLIST", "HEALTHY"]
    collection_action: str
    outstanding_bill: float
    expected_delayed_exposure: float
    utilization_ratio: float
    pay_to_bill_ratio: float
    late_months_count: int
    threshold: float
    risk_factors: list[RiskFactor]
    payment_history: list[int]
    raw_account: dict[str, float]
    true_label: Optional[int] = None
    latency_ms: float


class CollectionQueueResponse(BaseModel):
    total_accounts: int
    flagged_accounts: int
    critical_accounts: int
    total_outstanding_bill: float
    total_expected_exposure: float
    threshold: float
    queue: list[AccountScore]
    latency_ms: float


class HealthResponse(BaseModel):
    status: str
    onnx_ready: bool
    champion_model: str
    input_name: str
    n_features: int
    optimal_threshold: float
