from fastapi import APIRouter, HTTPException
from models.routing_model import RoutingResponse, SafestExitRank, EvacuationPath
from services.routing_service import routing_service

router = APIRouter(prefix="/routing", tags=["Dynamic Evacuation Routing"])

@router.get("/paths", response_model=RoutingResponse)
def get_all_evacuation_paths():
    """Compute primary safest routes, alternate backup routes, and safest exit rankings."""
    return routing_service.calculate_all_routes()

@router.get("/room/{room_id}")
def get_room_route(room_id: str):
    """Compute customized primary and alternate evacuation route for a specific room."""
    return routing_service.calculate_room_route(room_id)

@router.get("/exits/safest", response_model=list[SafestExitRank])
def get_safest_exits():
    """Retrieve ranked list of campus emergency exits ordered by safety score and hazard distance."""
    return routing_service.calculate_all_routes().safest_exits
