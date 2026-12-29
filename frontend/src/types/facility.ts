export interface SurroundingEnvironment {
  is_coastal_sea: boolean;
  dist_sea_km?: number | null;
  is_river_bank: boolean;
  dist_river_km?: number | null;
  is_near_lake: boolean;
  is_near_dam: boolean;
  is_near_mountain: boolean;
  dist_mountain_km?: number | null;
  is_hilly_area: boolean;
  is_valley: boolean;
  is_flat_terrain: boolean;
  is_low_lying: boolean;
  is_elevated: boolean;
  is_sandy_desert: boolean;
  is_forest_vegetation: boolean;
  dist_forest_km?: number | null;
  is_urban_area: boolean;
  is_dense_city_center: boolean;
  is_suburban: boolean;
  is_rural: boolean;
  is_industrial_zone: boolean;
  dist_industrial_km?: number | null;
  is_mining_area: boolean;
  is_construction_zone: boolean;
  is_near_highway: boolean;
  is_near_railway: boolean;
  is_near_airport: boolean;
  is_near_port: boolean;
}

export interface GeographicalLocation {
  country: string;
  state_region: string;
  city: string;
  locality_area: string;
  latitude?: number;
  longitude?: number;
}

export interface FacilityProfile {
  facility_purpose: string;
  facility_name: string;
  total_floors: number;
  estimated_occupancy: number;
  location: GeographicalLocation;
  environment: SurroundingEnvironment;
}

export interface HazardProfileItem {
  id: string;
  hazard_type: string;
  title: string;
  category: 'Natural' | 'Man-Made';
  relevance: 'High' | 'Moderate' | 'Low';
  likelihood_pct: number;
  severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  exposure: string;
  vulnerability: string;
  risk_score: number;
  priority: number;
  reason_for_risk: string;
  potential_triggered_scenarios: string[];
  environmental_dependencies: string[];
}

export interface FacilityHazardAnalysisResponse {
  facility_profile: FacilityProfile;
  natural_hazards: HazardProfileItem[];
  man_made_hazards: HazardProfileItem[];
  overall_facility_risk_score: number;
  top_recommended_scenario: string;
  analysis_summary: string;
}

export interface ManualRoomItem {
  id: string;
  name: string;
  code: string;
  room_type: string;
  capacity: number;
  area_sqm: number;
  floor: number;
  doors_count: number;
  is_exit_connected: boolean;
}

export interface ManualBuildingSpecification {
  building_name: string;
  total_floors: number;
  rooms: ManualRoomItem[];
  total_exits: number;
}
