from typing import List, Optional, Dict
from pydantic import BaseModel

class TrappedLocator(BaseModel):
    id: str
    room_id: str
    room_name: str
    block_id: str
    occupant_count: int
    vulnerable_count: int
    danger_level: str  # CRITICAL, HIGH, MODERATE
    recommended_entry_point: str

class ResponderTask(BaseModel):
    id: str
    priority: str  # CRITICAL, HIGH, MEDIUM
    category: str  # SEARCH_AND_RESCUE, FIRE_SUPPRESSION, MEDICAL_TRIAGE
    title: str
    description: str
    target_room_name: str
    is_completed: bool = False

class WebhookPayload(BaseModel):
    webhook_type: str  # 911_DISPATCH, SMS_BROADCAST, BUILDING_AUTOMATION
    status: str  # DELIVERED, PENDING, FAILED
    destination: str
    payload_summary: str
    timestamp: str

class DispatchSummary(BaseModel):
    threat_level: str
    active_responder_tasks: List[ResponderTask]
    trapped_locators: List[TrappedLocator]
    webhooks_history: List[WebhookPayload]
