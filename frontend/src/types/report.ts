export interface WhatIfRequest {
  scenario_name: string;
  block_exit_id?: string | null;
  trigger_room_id?: string | null;
  hazard_type?: string;
  crowd_multiplier?: number;
}

export interface WhatIfResult {
  scenario_name: string;
  baseline_evacuation_time_sec: number;
  scenario_evacuation_time_sec: number;
  baseline_trapped_count: number;
  scenario_trapped_count: number;
  baseline_safest_exit: string;
  scenario_safest_exit: string;
  evacuation_delay_pct: number;
  summary: string;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

export interface CVFeedFrame {
  camera_id: string;
  location_name: string;
  status: 'NORMAL' | 'WARNING' | 'CRITICAL_ALERT';
  smoke_confidence_pct: number;
  fire_confidence_pct: number;
  detected_occupants_count: number;
  bounding_boxes: BoundingBox[];
}

export interface IncidentReport {
  report_id: string;
  generated_at: string;
  incident_title: string;
  emergency_type: string;
  peak_threat_level: string;
  total_duration_sec: number;
  peak_temperature_c: number;
  total_occupants: number;
  evacuated_count: number;
  trapped_count: number;
  evacuation_completion_pct: number;
  primary_hazard_location: string;
  primary_exit_used: string;
  incident_timeline: Array<{ time: string; event: string; severity: string }>;
  tactical_directives_logged: Array<{ priority: string; category: string; directive: string; description: string }>;
  executive_recommendations: string[];
}
