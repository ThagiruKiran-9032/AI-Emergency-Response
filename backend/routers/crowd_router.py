from fastapi import APIRouter, Query
from models.crowd_model import CrowdState
from services.crowd_service import crowd_service
from services.simulation_service import simulation_service

router = APIRouter(prefix="/crowd", tags=["Crowd Dynamics & Agent Simulation"])

@router.get("/state", response_model=CrowdState)
def get_crowd_state():
    """Retrieve active agent positions, states, room densities, bottlenecks, and evacuation metrics."""
    return crowd_service.get_state()

@router.post("/step", response_model=CrowdState)
def step_crowd(delta_sec: int = Query(default=5, ge=1, le=60)):
    """Advance agent positions alongside simulation step."""
    sim_state = simulation_service.get_state()
    return crowd_service.step_crowd(delta_sec=delta_sec, sim_state=sim_state)

@router.post("/reset", response_model=CrowdState)
def reset_crowd():
    """Reset all occupants to calm state and initial room positions."""
    return crowd_service.reset_crowd()
