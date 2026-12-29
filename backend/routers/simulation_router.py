from fastapi import APIRouter, HTTPException, Query
from models.simulation_model import SimulationState, HazardTriggerRequest
from services.simulation_service import simulation_service
from services.ai_service import ai_service

router = APIRouter(prefix="/simulation", tags=["Emergency Simulation Core"])

@router.get("/state", response_model=SimulationState)
def get_simulation_state():
    """Retrieve active emergency simulation state, room temperatures, smoke levels, and event log."""
    return simulation_service.get_state()

@router.post("/trigger", response_model=SimulationState)
def trigger_hazard(req: HazardTriggerRequest):
    """Trigger a new fire, smoke, or gas emergency hazard in a room."""
    try:
        res = simulation_service.trigger_hazard(req)
        # Automatically trigger public broadcast on hazard ignition
        ai_service.analyze_situation()
        return res
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.post("/step", response_model=SimulationState)
def step_simulation(delta_sec: int = Query(default=5, ge=1, le=60)):
    """Advance simulation clock by N seconds and compute fire/smoke cellular spread physics."""
    return simulation_service.step_simulation(delta_sec=delta_sec)

@router.post("/reset", response_model=SimulationState)
def reset_simulation():
    """Suppress all active fires, clear smoke/gas hazards, reset AI broadcasts, and reset simulation clock to 0."""
    ai_service.reset()
    return simulation_service.reset_simulation()
