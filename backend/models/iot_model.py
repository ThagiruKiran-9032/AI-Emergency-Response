from typing import List, Optional, Dict, Any
from pydantic import BaseModel

class IoTSensor(BaseModel):
    id: str
    code: str
    sensor_type: str  # THERMAL, OPTICAL_SMOKE, TOXIC_GAS, OCCUPANCY_RADAR
    room_id: Optional[str] = None
    location_name: str
    x: float
    y: float
    current_reading: float
    unit: str
    battery_pct: float = 98.0
    status: str = "ONLINE"  # ONLINE, WARNING, CRITICAL, OFFLINE

class HVACState(BaseModel):
    exhaust_fans_active: bool = False
    fan_speed_pct: int = 0
    fire_doors_sealed: bool = False
    duct_isolation_active: bool = False

class SimulationSnapshot(BaseModel):
    step_sec: int
    timestamp: str
    simulation_state: Dict[str, Any]
    crowd_summary: Dict[str, Any]
    threat_level: str

class ReplayState(BaseModel):
    snapshots: List[SimulationSnapshot]
    max_step_sec: int
    current_scrub_sec: int
