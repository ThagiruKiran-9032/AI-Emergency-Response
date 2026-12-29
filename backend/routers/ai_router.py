from fastapi import APIRouter, Query, Body
from typing import Optional
from models.ai_model import AISituationAnalysis, EmergencyAlert
from services.ai_service import ai_service

router = APIRouter(prefix="/ai", tags=["AI Recommendation & Alerting System"])

@router.get("/analysis", response_model=AISituationAnalysis)
def get_ai_situation_analysis():
    """Synthesize live hazard state, crowd distribution, and routes into AI tactical directives."""
    return ai_service.analyze_situation()

@router.get("/alerts", response_model=EmergencyAlert)
def get_active_emergency_alerts():
    """Retrieve active emergency public broadcast alert."""
    return ai_service.analyze_situation().public_broadcast

@router.post("/broadcast", response_model=EmergencyAlert)
def trigger_public_broadcast(message: Optional[str] = Body(default=None, embed=True)):
    """Dispatch a public broadcast emergency announcement across campus."""
    return ai_service.trigger_broadcast(custom_msg=message)
