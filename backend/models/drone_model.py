from typing import List, Optional
from pydantic import BaseModel

class DroneTelemetry(BaseModel):
    altitude_m: float
    battery_pct: float
    infrared_temp_c: float
    camera_status: str  # ACTIVE, SCANNING, RETURNING
    target_location_name: str

class DronePatrol(BaseModel):
    id: str
    code: str
    drone_type: str  # THERMAL_RECON, EGRESS_PATROL
    x: float
    y: float
    status: str  # PATROLLING, DISPATCHED, HOVERING
    telemetry: DroneTelemetry

class DroneFleetStatus(BaseModel):
    active_drones: List[DronePatrol]
    total_area_scanned_pct: float
    fleet_health: str
