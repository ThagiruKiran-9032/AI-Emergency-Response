from fastapi import APIRouter, Body
from typing import Optional
from models.dispatch_model import DispatchSummary, WebhookPayload
from services.dispatch_service import dispatch_service

router = APIRouter(prefix="/dispatch", tags=["First Responder Mobile Dispatch & Webhooks"])

@router.get("/summary", response_model=DispatchSummary)
def get_first_responder_dispatch_summary():
    """Retrieve tactical responder tasks, trapped occupant locators, and external webhook logs."""
    return dispatch_service.get_dispatch_summary()

@router.post("/task/complete", response_model=DispatchSummary)
def complete_responder_task(task_id: str = Body(..., embed=True)):
    """Mark tactical responder directive as completed."""
    return dispatch_service.complete_task(task_id)

@router.post("/webhook/trigger", response_model=WebhookPayload)
def trigger_external_webhook(webhook_type: str = Body(default="911_DISPATCH", embed=True)):
    """Trigger manual external emergency webhook (911 Dispatch, SMS Alert, Building Automation)."""
    return dispatch_service.trigger_webhook(webhook_type)
