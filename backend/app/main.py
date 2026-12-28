from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import health, payment
from app.core.config import settings
from app.inference.engine import PaymentDelayEngine
from app.services.payment_service import PaymentService


@asynccontextmanager
async def lifespan(app: FastAPI):
    engine = PaymentDelayEngine(
        models_dir=settings.models_path,
        default_threshold=settings.delay_threshold,
    )
    engine.load()
    app.state.service = PaymentService(engine=engine, reports_dir=settings.reports_path)
    yield


app = FastAPI(
    title="PaymentDelay Predictor API",
    description="Day 76/100 — Invoice & Credit Payment Delay Risk Engine (ONNX CPU)",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(payment.router)
