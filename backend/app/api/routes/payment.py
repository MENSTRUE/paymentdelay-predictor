from fastapi import APIRouter, File, Form, HTTPException, Query, Request, UploadFile
from app.schemas.payment import AccountScore, CollectionQueueResponse, ScoreRequest

router = APIRouter(prefix="/api/v1", tags=["payment-delay"])


@router.get("/samples", response_model=CollectionQueueResponse)
def get_sample_queue(
    request: Request,
    threshold: float | None = Query(default=None, ge=0.10, le=0.90),
):
    try:
        return request.app.state.service.get_sample_queue(threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@router.post("/score", response_model=AccountScore)
def score_single_account(payload: ScoreRequest, request: Request):
    try:
        return request.app.state.service.score_single(
            account_dict=payload.account.model_dump(),
            threshold=payload.threshold,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/batch-csv", response_model=CollectionQueueResponse)
async def batch_score_csv(
    request: Request,
    file: UploadFile = File(...),
    threshold: float | None = Form(default=None),
):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only .csv files are supported.")
    raw = await file.read()
    if len(raw) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CSV exceeds 5 MB limit.")
    try:
        return request.app.state.service.score_csv(raw, threshold=threshold)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
