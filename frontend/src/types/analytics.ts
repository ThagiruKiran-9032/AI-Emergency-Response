export interface FloorLevel {
  level_id: string;
  level_name: string;
  elevation_m: number;
  total_rooms: number;
  active_occupants: number;
  hazard_status: 'SAFE' | 'WARNING' | 'CRITICAL';
  stairwell_access_open: boolean;
}

export interface ArchitecturalRecommendation {
  id: string;
  target_location: string;
  recommendation_type: string;
  current_capacity_per_min: number;
  proposed_capacity_per_min: number;
  time_saved_seconds: number;
  impact_level: 'HIGH' | 'MEDIUM' | 'LOW';
  description: string;
}

export interface PredictiveAnalytics {
  estimated_clearance_time_sec: number;
  bottleneck_risk_index_pct: number;
  stairwell_congestion_pct: number;
  vertical_fire_spread_risk: 'LOW' | 'MODERATE' | 'HIGH' | 'EXTREME';
  architectural_recommendations: ArchitecturalRecommendation[];
  floors: FloorLevel[];
}

export interface AuditExportResponse {
  generated_at: string;
  total_events_logged: number;
  csv_content: string;
}
