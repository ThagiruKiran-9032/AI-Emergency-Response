from typing import List, Optional
from pydantic import BaseModel, Field

class Point(BaseModel):
    x: float
    y: float

class Door(BaseModel):
    id: str
    name: str
    x: float
    y: float
    connects_to_node: Optional[str] = None

class Room(BaseModel):
    id: str
    name: str
    code: str
    block_id: str
    floor: int = 1
    x: float
    y: float
    width: float
    height: float
    capacity: int = 30
    current_occupancy: int = 0
    hazard_status: str = "safe"  # safe, warning, danger
    hazard_type: Optional[str] = None  # fire, smoke, gas, none
    doors: List[Door] = []
    color: Optional[str] = "#3B82F6"

class Block(BaseModel):
    id: str
    name: str
    code: str  # e.g., "A", "B", "C"
    floors: int = 3
    description: str
    x: float
    y: float
    width: float
    height: float
    color: str = "#1E293B"
    rooms: List[str] = []  # Room IDs

class Exit(BaseModel):
    id: str
    name: str
    code: str  # e.g., "EXIT_MAIN", "EXIT_NORTH", "EXIT_EAST"
    x: float
    y: float
    capacity_per_min: int = 100
    is_blocked: bool = False
    block_id: Optional[str] = None

class GraphNode(BaseModel):
    id: str
    label: str
    node_type: str  # room, corridor, staircase, exit
    x: float
    y: float
    floor: int = 1
    block_id: Optional[str] = None
    room_id: Optional[str] = None
    hazard_level: float = 0.0  # 0.0 safe -> 1.0 critical

class GraphEdge(BaseModel):
    id: str
    from_node: str
    to_node: str
    distance: float
    is_blocked: bool = False
    risk_weight: float = 1.0

class CampusMap(BaseModel):
    id: str = "campus_01"
    name: str = "Main University Campus"
    width: float = 1200
    height: float = 800
    blocks: List[Block]
    rooms: List[Room]
    exits: List[Exit]
    nodes: List[GraphNode]
    edges: List[GraphEdge]
