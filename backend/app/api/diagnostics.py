
from fastapi import APIRouter, HTTPException

from app.schemas.diagnostic import DiagnosticRequest
from app.services.diagnostic_service import DiagnosticEngine


router = APIRouter(
    prefix="/api/v1/diagnostics",
    tags=["AI Diagnostics"]
)

engine = DiagnosticEngine()


@router.post("/analyze")
def analyze_station(request: DiagnosticRequest):

    try:

        result = engine.diagnose(
            sensor_data=request.sensor_data.model_dump(),
            temperature_history=request.temperature_history
        )

        return {
            "success": True,
            "data": result
        }

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail="Diagnostic processing failed"
        ) from error
