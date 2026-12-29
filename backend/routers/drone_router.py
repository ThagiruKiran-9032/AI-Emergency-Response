from fastapi import APIRouter, Body
from models.drone_model import DroneFleetStatus
from services.drone_service import drone_service

router = APIRouter(prefix="/drones", tags=["Autonomous Drone Fleet Reconnaissance"])

@router.get("/status", response_model=DroneFleetStatus)
def get_drone_fleet_status():
    """Retrieve active autonomous aerial drone fleet coordinates and thermal telemetry."""
    return drone_service.get_fleet_status()

@router.post("/dispatch", response_model=DroneFleetStatus)
def dispatch_drone(drone_id: str = Body(..., embed=True), target_room_id: str = Body(..., embed=True)):
    """Dispatch aerial drone patrol to specific hazard target room."""
    return drone_service.dispatch_drone(drone_id, target_room_id)
