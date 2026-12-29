from typing import List, Optional, Dict
from pydantic import BaseModel

class FloorLevel(BaseModel):
    level_id: str  # L1, L2, L3
    level_name: str  # Ground Floor L1, First Floor L2, Roof Deck L3
    elevation_m: float
    total_rooms: int
    active_occupants: int
    hazard_status: str  # SAFE, WARNING, CRITICAL
    stairwell_access_open: bool

class ArchitecturalRecommendation(BaseModel):
    id: str
    target_location: str
    recommendation_type: str  # DOOR_WIDENING, CORRIDOR_EXPANSION, STAIRWELL_ADDITION
    current_capacity_per_min: int
    proposed_capacity_per_min: int
    time_saved_seconds: float
    impact_level: str  # HIGH, MEDIUM, LOW
    description: str

class PredictiveAnalytics(BaseModel):
    estimated_clearance_time_sec: float
    bottleneck_risk_index_pct: float
    stairwell_congestion_pct: float
    vertical_fire_spread_risk: str  # LOW, MODERATE, HIGH, EXTREME
    architectural_recommendations: List[ArchitecturalRecommendation]
    floors: List[FloorLevel]

class AuditLogItem(BaseModel):
    timestamp: str
    event_type: str
    location: str
    details: str
    severity: str

class AuditExportResponse(BaseModel):
    generated_at: str
    total_events_logged: int
    csv_content: str
