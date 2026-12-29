from fastapi import APIRouter, HTTPException
from models.map_model import CampusMap, Block, Room, Exit, GraphNode, GraphEdge
from services.map_service import map_service

router = APIRouter(prefix="/map", tags=["Digital Map"])

@router.get("", response_model=CampusMap)
def get_campus_map():
    """Retrieve full interactive campus map data including blocks, rooms, exits, and graph mesh."""
    return map_service.get_default_campus_map()

@router.get("/summary")
def get_map_summary():
    """Get high-level summary statistics of the campus map."""
    cmap = map_service.get_default_campus_map()
    total_capacity = sum(r.capacity for r in cmap.rooms)
    total_occupancy = sum(r.current_occupancy for r in cmap.rooms)
    
    return {
        "map_id": cmap.id,
        "name": cmap.name,
        "dimensions": {"width": cmap.width, "height": cmap.height},
        "total_blocks": len(cmap.blocks),
        "total_rooms": len(cmap.rooms),
        "total_exits": len(cmap.exits),
        "total_nodes": len(cmap.nodes),
        "total_edges": len(cmap.edges),
        "total_capacity": total_capacity,
        "total_occupancy": total_occupancy,
        "occupancy_rate_pct": round((total_occupancy / total_capacity) * 100, 1) if total_capacity > 0 else 0
    }

@router.get("/blocks", response_model=list[Block])
def get_blocks():
    """Retrieve list of building blocks."""
    return map_service.get_default_campus_map().blocks

@router.get("/rooms", response_model=list[Room])
def get_rooms():
    """Retrieve list of rooms."""
    return map_service.get_default_campus_map().rooms

@router.get("/exits", response_model=list[Exit])
def get_exits():
    """Retrieve list of emergency exits."""
    return map_service.get_default_campus_map().exits

@router.get("/nodes", response_model=list[GraphNode])
def get_nodes():
    """Retrieve pathfinding graph nodes."""
    return map_service.get_default_campus_map().nodes

@router.get("/edges", response_model=list[GraphEdge])
def get_edges():
    """Retrieve pathfinding graph edges."""
    return map_service.get_default_campus_map().edges
