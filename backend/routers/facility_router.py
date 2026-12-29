from fastapi import APIRouter, HTTPException
from models.facility_model import (
    FacilityProfile, FacilityHazardAnalysisResponse, ManualBuildingSpecification
)
from services.hazard_analysis_service import hazard_analysis_service
from services.map_service import map_service
from services.simulation_service import simulation_service
from services.crowd_service import crowd_service
from services.routing_service import routing_service
from services.ai_service import ai_service

router = APIRouter(prefix="/facility", tags=["Facility Setup & Hazard Intelligence"])

_current_facility_profile: FacilityProfile = FacilityProfile()

FACILITY_PURPOSE_CATEGORIES = [
    "School", "College / University", "Hospital", "Clinic / Medical Center",
    "Apartment / Residential Complex", "Shopping Mall", "Supermarket",
    "Office / Corporate Building", "IT Park", "Factory", "Manufacturing Plant",
    "Warehouse", "Laboratory", "Chemical / Industrial Facility", "Hotel / Resort",
    "Stadium / Event Venue", "Cinema / Theater", "Airport", "Railway Station",
    "Metro Station", "Bus Terminal", "Government Building", "Religious / Cultural Facility",
    "Data Center", "Power / Utility Facility", "Fuel / Energy Facility",
    "Construction Site", "Mixed-Use Facility", "Other"
]

@router.get("/categories")
def get_facility_categories():
    """Returns list of supported facility purpose categories."""
    return {"categories": FACILITY_PURPOSE_CATEGORIES}

@router.post("/analyze-hazards", response_model=FacilityHazardAnalysisResponse)
def analyze_facility_hazards(profile: FacilityProfile):
    """Run context-aware hazard risk analysis based on facility purpose, location, and surrounding environment."""
    global _current_facility_profile
    _current_facility_profile = profile
    analysis = hazard_analysis_service.analyze_facility_hazards(profile)
    map_service.apply_facility_context(profile, analysis)
    simulation_service.reset_simulation()
    return analysis

@router.post("/setup-profile")
def setup_facility_profile(profile: FacilityProfile):
    """Save facility profile into active simulation engine context."""
    global _current_facility_profile
    _current_facility_profile = profile
    analysis = hazard_analysis_service.analyze_facility_hazards(profile)
    map_service.apply_facility_context(profile, analysis)
    simulation_service.reset_simulation()
    return {
        "status": "SUCCESS",
        "message": f"Facility profile '{profile.facility_name}' ({profile.facility_purpose}) in {profile.location.city} saved successfully.",
        "analysis": analysis
    }

@router.post("/manual-building")
def generate_from_manual_specification(spec: ManualBuildingSpecification):
    """Convert manual user building specification into structured building model & simulation graph."""
    if len(spec.rooms) == 0:
        raise HTTPException(status_code=400, detail="At least 1 room must be specified.")

    from models.blueprint_model import (
        StructuredBuildingModel, DetectedRoom, BoundingBox, Point2D, DetectedDoor, DetectedExit, ExtractionSummary
    )

    detected_rooms = []
    width_step = 220.0
    height_step = 160.0
    grid_cols = 3

    for idx, rm in enumerate(spec.rooms):
        col = idx % grid_cols
        row = idx // grid_cols
        rx = 60.0 + col * (width_step + 40.0)
        ry = 80.0 + row * (height_step + 60.0)

        detected_rooms.append(
            DetectedRoom(
                id=rm.id,
                name=rm.name,
                type=rm.room_type,
                floor=rm.floor,
                area_sqm=rm.area_sqm,
                bounds=BoundingBox(x=rx, y=ry, width=width_step, height=height_step),
                center=Point2D(x=rx + width_step / 2.0, y=ry + height_step / 2.0),
                confidence=0.98,
                confidence_level="HIGH",
                capacity=rm.capacity,
                capacity_source="manual"
            )
        )

    model = StructuredBuildingModel(
        building_name=spec.building_name,
        floors_count=spec.total_floors,
        width_px=800,
        height_px=600,
        scale_m_per_px=0.05,
        rooms=detected_rooms,
        corridors=[],
        doors=[
            DetectedDoor(
                id="door_1",
                connects=[spec.rooms[0].id if spec.rooms else "R001", "corridor_1"],
                width_m=1.2,
                location=Point2D(x=200.0, y=240.0),
                confidence=0.95
            )
        ],
        stairs=[],
        exits=[
            DetectedExit(id="E001", floor=1, location=Point2D(x=40.0, y=280.0), is_emergency_exit=True, confidence=0.98),
            DetectedExit(id="E002", floor=1, location=Point2D(x=760.0, y=280.0), is_emergency_exit=True, confidence=0.98)
        ],
        summary=ExtractionSummary(
            total_floors=spec.total_floors,
            rooms_detected=len(detected_rooms),
            corridors_detected=1,
            doors_detected=1,
            stairs_detected=0,
            exits_detected=2,
            overall_confidence_pct=98.0,
            low_confidence_warnings=[]
        )
    )

    map_service.sync_custom_blueprint_model(model)
    sim_state = simulation_service.reset_simulation()
    c_state = crowd_service.reset_crowd()
    routing_res = routing_service.calculate_all_routes()
    ai_service.reset()

    return {
        "status": "SUCCESS",
        "message": f"Successfully generated building model for '{spec.building_name}'. Loaded {len(spec.rooms)} rooms from manual specification.",
        "rooms_loaded": len(spec.rooms),
        "exits_loaded": 2,
        "occupants_simulated": c_state.summary.total_occupants
    }
