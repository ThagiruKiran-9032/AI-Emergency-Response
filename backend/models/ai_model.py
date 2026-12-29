from typing import List, Optional
from pydantic import BaseModel

class TacticalDirective(BaseModel):
    id: str
    priority: str  # CRITICAL, HIGH, MEDIUM, LOW
    category: str  # FIRE_SUPPRESSION, CROWD_EVACUATION, RESCUE_ASSISTANCE, BOTTLENECK_MANAGEMENT
    title: str
    description: str
    target_block_id: Optional[str] = None
    target_room_id: Optional[str] = None
    is_completed: bool = False

class EmergencyAlert(BaseModel):
    id: str
    timestamp: str
    alert_type: str  # GENERAL_ANNOUNCEMENT, HAZARD_WARNING, CRITICAL_EVACUATION
    threat_level: str  # LOW, MODERATE, HIGH, CRITICAL
    title: str
    message: str
    recommended_exit_name: Optional[str] = None
    is_active: bool = True

class AISituationAnalysis(BaseModel):
    timestamp: str
    threat_level: str  # LOW, MODERATE, HIGH, CRITICAL
    threat_score_pct: float  # 0.0 to 100.0%
    situation_summary: str
    primary_hazard_location: Optional[str] = None
    active_fires_count: int
    trapped_occupants_count: int
    vulnerable_at_risk_count: int
    recommended_global_exit: str
    directives: List[TacticalDirective]
    public_broadcast: EmergencyAlert
