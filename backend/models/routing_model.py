from typing import List, Optional
from pydantic import BaseModel

class RouteNodePoint(BaseModel):
    node_id: str
    label: str
    x: float
    y: float
    is_blocked: bool = False
    hazard_level: float = 0.0

class EvacuationPath(BaseModel):
    room_id: str
    room_name: str
    block_id: str
    target_exit_id: str
    target_exit_name: str
    route_type: str = "primary"  # primary, alternate, fallback
    is_blocked: bool = False
    total_distance_m: float
    total_risk_score: float
    est_evacuation_time_sec: float
    path_nodes: List[RouteNodePoint]

class SafestExitRank(BaseModel):
    exit_id: str
    exit_name: str
    exit_code: str
    block_id: Optional[str] = None
    is_blocked: bool = False
    capacity_per_min: int
    safety_score_pct: float  # 0 to 100%
    distance_from_fire_m: float
    active_queue_count: int

class RoutingResponse(BaseModel):
    primary_paths: List[EvacuationPath]
    alternate_paths: List[EvacuationPath]
    fallback_paths: List[EvacuationPath] = []
    safest_exits: List[SafestExitRank]
    recommended_global_exit: str
