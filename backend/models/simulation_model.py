from typing import List, Optional, Dict
from pydantic import BaseModel, Field

class Incident(BaseModel):
    id: str
    incident_type: str  # earthquake, fire, cyclone, flood, gas, chemical
    title: str          # e.g., "MAGNITUDE 6.8 EARTHQUAKE"
    room_id: Optional[str] = None
    room_name: Optional[str] = None
    block_id: Optional[str] = None
    intensity: float = 0.8
    severity: str = "CRITICAL"  # LOW, MODERATE, HIGH, CRITICAL
    start_time_sec: int = 0
    status: str = "ACTIVE"      # ACTIVE, CONTAINED, RESOLVED

class HazardTriggerRequest(BaseModel):
    room_id: str
    hazard_type: str = "fire"  # fire, chemical, gas, earthquake, cyclone, flood
    intensity: float = 0.8  # 0.0 to 1.0
    scenario_id: Optional[str] = None

class HazardEvent(BaseModel):
    id: str
    timestamp: str
    simulation_time_sec: int
    event_type: str  # DETECTION, SPREAD, RISK_ESCALATION, EXTINGUISHED, RESET, CASCADE
    room_id: Optional[str] = None
    room_name: Optional[str] = None
    block_id: Optional[str] = None
    message: str
    severity: str = "info"  # info, warning, danger, critical

class RoomHazardState(BaseModel):
    room_id: str
    room_name: str
    block_id: str
    hazard_status: str = "safe"  # safe, warning, danger
    hazard_type: Optional[str] = None
    temperature_c: float = 22.0  # Celsius (baseline 22°C)
    smoke_density_pct: float = 0.0  # 0 to 100%
    risk_index: float = 0.0  # 0.0 to 1.0
    is_on_fire: bool = False
    is_blocked: bool = False

class RiskZoneSummary(BaseModel):
    safe_rooms_count: int = 0
    warning_rooms_count: int = 0
    danger_rooms_count: int = 0
    total_blocked_nodes: int = 0
    total_blocked_exits: int = 0
    active_fires_count: int = 0
    highest_temperature_c: float = 22.0

class SimulationState(BaseModel):
    simulation_time_sec: int = 0
    is_running: bool = False
    active_scenario_id: Optional[str] = None

    primary_incident: Optional[Incident] = None
    secondary_incidents: List[Incident] = []

    active_hazards: List[str] = []
    room_states: Dict[str, RoomHazardState] = {}
    blocked_node_ids: List[str] = []
    blocked_edge_ids: List[str] = []
    blocked_exit_ids: List[str] = []
    events: List[HazardEvent] = []
    risk_summary: RiskZoneSummary = Field(default_factory=RiskZoneSummary)
