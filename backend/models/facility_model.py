from typing import List, Optional, Dict
from pydantic import BaseModel, Field

class SurroundingEnvironment(BaseModel):
    is_coastal_sea: bool = False
    dist_sea_km: Optional[float] = None
    is_river_bank: bool = False
    dist_river_km: Optional[float] = None
    is_near_lake: bool = False
    is_near_dam: bool = False
    is_near_mountain: bool = False
    dist_mountain_km: Optional[float] = None
    is_hilly_area: bool = False
    is_valley: bool = False
    is_flat_terrain: bool = True
    is_low_lying: bool = False
    is_elevated: bool = False
    is_sandy_desert: bool = False
    is_forest_vegetation: bool = False
    dist_forest_km: Optional[float] = None
    is_urban_area: bool = True
    is_dense_city_center: bool = False
    is_suburban: bool = False
    is_rural: bool = False
    is_industrial_zone: bool = False
    dist_industrial_km: Optional[float] = None
    is_mining_area: bool = False
    is_construction_zone: bool = False
    is_near_highway: bool = False
    is_near_railway: bool = False
    is_near_airport: bool = False
    is_near_port: bool = False

class GeographicalLocation(BaseModel):
    country: str = "India"
    state_region: str = "Karnataka"
    city: str = "Bengaluru"
    locality_area: str = "Whitefield Industrial Area"
    latitude: Optional[float] = 12.9716
    longitude: Optional[float] = 77.5946

class FacilityProfile(BaseModel):
    facility_purpose: str = "Hospital"  # Hospital, University, Shopping Mall, Chemical Facility, Airport, Metro, etc.
    facility_name: str = "City Care Central Hospital & Emergency Center"
    total_floors: int = 4
    estimated_occupancy: int = 350
    location: GeographicalLocation = Field(default_factory=GeographicalLocation)
    environment: SurroundingEnvironment = Field(default_factory=SurroundingEnvironment)

class HazardProfileItem(BaseModel):
    id: str
    hazard_type: str  # fire, gas, chemical, earthquake, cyclone, flood, power_failure, explosion, landslide
    title: str
    category: str  # Natural vs Man-Made
    relevance: str  # High, Moderate, Low
    likelihood_pct: float  # 0 to 100%
    severity: str  # LOW, MODERATE, HIGH, CRITICAL
    exposure: str  # LOW, MODERATE, HIGH, VERY HIGH
    vulnerability: str  # LOW, MODERATE, HIGH, VERY HIGH
    risk_score: float  # 0.0 to 10.0
    priority: int  # 1 (Highest) to N
    reason_for_risk: str
    potential_triggered_scenarios: List[str] = []
    environmental_dependencies: List[str] = []

class HazardRelationshipNode(BaseModel):
    primary_hazard_type: str
    secondary_hazard_type: str
    trigger_delay_sec: int
    trigger_condition: str
    probability_pct: float
    description: str
    state: str = "POTENTIAL"  # POTENTIAL, MONITORING, TRIGGER CONDITION MET, TRIGGERED, ACTIVE, ESCALATED, RESOLVED

class FacilityHazardAnalysisResponse(BaseModel):
    facility_profile: FacilityProfile
    natural_hazards: List[HazardProfileItem] = []
    man_made_hazards: List[HazardProfileItem] = []
    overall_facility_risk_score: float = 7.5
    top_recommended_scenario: str = "gas"
    analysis_summary: str = ""

class ManualRoomItem(BaseModel):
    id: str
    name: str
    code: str
    room_type: str = "lab"  # lab, classroom, office, corridor, server_room, lounge, auditorium, ward
    capacity: int = 30
    area_sqm: float = 60.0
    floor: int = 1
    doors_count: int = 2
    is_exit_connected: bool = False

class ManualBuildingSpecification(BaseModel):
    building_name: str = "Custom Building Facility"
    total_floors: int = 2
    rooms: List[ManualRoomItem] = []
    total_exits: int = 2
