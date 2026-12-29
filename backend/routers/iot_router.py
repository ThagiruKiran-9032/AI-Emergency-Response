from fastapi import APIRouter, Query, Body
from typing import List, Optional
from models.iot_model import IoTSensor, HVACState, ReplayState
from services.iot_service import iot_service

router = APIRouter(prefix="/iot", tags=["IoT Sensor Network & HVAC Controls"])

@router.get("/sensors", response_model=List[IoTSensor])
def get_campus_iot_sensors():
    """Retrieve live campus IoT sensor network telemetry."""
    return iot_service.get_sensors()

@router.get("/hvac", response_model=HVACState)
def get_hvac_system_state():
    """Retrieve active HVAC smoke ventilation system status."""
    return iot_service.get_hvac_state()

@router.post("/hvac/control", response_model=HVACState)
def update_hvac_controls(
    exhaust_fans: Optional[bool] = Body(default=None, embed=True),
    fan_speed: Optional[int] = Body(default=None, embed=True),
    fire_doors: Optional[bool] = Body(default=None, embed=True)
):
    """Toggle HVAC smoke exhaust fans, fan speeds %, and fire compartment door seals."""
    return iot_service.update_hvac_controls(exhaust_fans, fan_speed, fire_doors)

@router.get("/replay/timeline", response_model=ReplayState)
def get_replay_timeline_history():
    """Retrieve time-series snapshots for historical incident replay scrubbing."""
    return iot_service.get_replay_history()
