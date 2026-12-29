from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class Point2D(BaseModel):
    x: float
    y: float

class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float

class DetectedRoom(BaseModel):
    id: str
    name: str
    type: str  # classroom, lab, office, corridor, restroom, open_space
    floor: int = 1
    area_sqm: float
    bounds: BoundingBox
    center: Point2D
    confidence: float
    confidence_level: str  # HIGH (>=0.9), MEDIUM (0.7-0.89), LOW (<0.7)
    capacity: Optional[int] = None
    capacity_source: str = "unknown"  # detected, inferred, unknown

class DetectedCorridor(BaseModel):
    id: str
    floor: int = 1
    width_m: float
    bounds: BoundingBox
    confidence: float

class DetectedDoor(BaseModel):
    id: str
    connects: List[str]  # room_id, corridor_id
    width_m: float = 1.2
    location: Point2D
    confidence: float

class DetectedStair(BaseModel):
    id: str
    connects_floors: List[int] = [1, 2]
    location: Point2D
    confidence: float

class DetectedExit(BaseModel):
    id: str
    floor: int = 1
    location: Point2D
    is_emergency_exit: bool = True
    confidence: float

class ExtractionSummary(BaseModel):
    total_floors: int = 1
    rooms_detected: int
    corridors_detected: int
    doors_detected: int
    stairs_detected: int
    exits_detected: int
    overall_confidence_pct: float
    low_confidence_warnings: List[str] = []

class StructuredBuildingModel(BaseModel):
    building_name: str = "Detected Building Blueprint"
    floors_count: int = 1
    width_px: int = 800
    height_px: int = 600
    scale_m_per_px: float = 0.05
    rooms: List[DetectedRoom] = []
    corridors: List[DetectedCorridor] = []
    doors: List[DetectedDoor] = []
    stairs: List[DetectedStair] = []
    exits: List[DetectedExit] = []
    summary: ExtractionSummary

class BlueprintUploadResponse(BaseModel):
    filename: str
    file_type: str
    image_url: str
    width_px: int
    height_px: int
    message: str

class BlueprintAnalysisResponse(BaseModel):
    building_model: StructuredBuildingModel
    processed_overlay_url: str
    progress_steps: List[Dict[str, Any]]

class BlueprintVerificationRequest(BaseModel):
    updated_building_model: StructuredBuildingModel
