from typing import List, Optional, Dict, Any
from pydantic import BaseModel

class WhatIfRequest(BaseModel):
    scenario_name: str
    block_exit_id: Optional[str] = None
    trigger_room_id: Optional[str] = None
    hazard_type: str = "fire"
    crowd_multiplier: float = 1.0

class WhatIfResult(BaseModel):
    scenario_name: str
    baseline_evacuation_time_sec: float
    scenario_evacuation_time_sec: float
    baseline_trapped_count: int
    scenario_trapped_count: int
    baseline_safest_exit: str
    scenario_safest_exit: str
    evacuation_delay_pct: float
    summary: str

class CVFeedFrame(BaseModel):
    camera_id: str
    location_name: str
    status: str  # NORMAL, WARNING, CRITICAL_ALERT
    smoke_confidence_pct: float
    fire_confidence_pct: float
    detected_occupants_count: int
    bounding_boxes: List[Dict[str, Any]]  # x, y, width, height, label

class IncidentReport(BaseModel):
    report_id: str
    generated_at: str
    incident_title: str
    emergency_type: str
    peak_threat_level: str
    total_duration_sec: int
    peak_temperature_c: float
    total_occupants: int
    evacuated_count: int
    trapped_count: int
    evacuation_completion_pct: float
    primary_hazard_location: str
    primary_exit_used: str
    incident_timeline: List[Dict[str, str]]
    tactical_directives_logged: List[Dict[str, str]]
    executive_recommendations: List[str]
