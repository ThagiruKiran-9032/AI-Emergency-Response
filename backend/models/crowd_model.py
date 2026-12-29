from typing import List, Optional, Dict
from pydantic import BaseModel, Field

class Agent(BaseModel):
    id: str
    name: str
    room_id: str
    block_id: str
    x: float
    y: float
    target_node_id: Optional[str] = None
    target_exit_id: Optional[str] = None
    speed_mps: float = 1.4  # meters per second (approx 1.2 to 1.6 m/s)
    state: str = "calm"  # calm, evacuating, panicked, trapped, safe_outside
    panic_level: float = 0.0  # 0.0 to 100.0%
    vulnerability: str = "standard"  # standard, mobility_impaired, elderly, injured
    is_safe: bool = False
    is_trapped: bool = False

class RoomDensity(BaseModel):
    room_id: str
    room_name: str
    occupant_count: int
    area_sqm: float
    density_people_sqm: float
    is_congested: bool = False

class BottleneckAlert(BaseModel):
    id: str
    location_name: str
    location_type: str  # door, corridor, staircase, exit
    x: float
    y: float
    occupants_waiting: int
    severity: str  # warning, critical

class CrowdSummary(BaseModel):
    total_occupants: int = 0
    calm_count: int = 0
    evacuating_count: int = 0
    panicked_count: int = 0
    trapped_count: int = 0
    safe_outside_count: int = 0
    vulnerable_count: int = 0
    average_panic_pct: float = 0.0
    active_bottlenecks_count: int = 0
    evacuation_completion_pct: float = 0.0

class CrowdState(BaseModel):
    agents: List[Agent] = []
    room_densities: Dict[str, RoomDensity] = {}
    bottlenecks: List[BottleneckAlert] = []
    summary: CrowdSummary = Field(default_factory=CrowdSummary)
