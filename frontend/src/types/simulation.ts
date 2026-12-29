export type EmergencyType = 'fire' | 'chemical' | 'gas' | 'earthquake' | 'cyclone' | 'flood';

export interface Incident {
  id: string;
  incident_type: EmergencyType | string;
  title: string;
  room_id?: string | null;
  room_name?: string | null;
  block_id?: string | null;
  intensity: number;
  severity: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  start_time_sec: number;
  status: 'ACTIVE' | 'CONTAINED' | 'RESOLVED';
}

export interface HazardTriggerRequest {
  room_id: string;
  hazard_type: EmergencyType | string;
  intensity?: number;
  scenario_id?: string;
}

export interface HazardEvent {
  id: string;
  timestamp: string;
  simulation_time_sec: number;
  event_type: 'DETECTION' | 'SPREAD' | 'RISK_ESCALATION' | 'EXTINGUISHED' | 'RESET' | 'SYSTEM' | 'CASCADE';
  room_id?: string;
  room_name?: string;
  block_id?: string;
  message: string;
  severity: 'info' | 'warning' | 'danger' | 'critical';
}

export interface RoomHazardState {
  room_id: string;
  room_name: string;
  block_id: string;
  hazard_status: 'safe' | 'warning' | 'danger';
  hazard_type?: string | null;
  temperature_c: number;
  smoke_density_pct: number;
  risk_index: number;
  is_on_fire: boolean;
  is_blocked: boolean;
}

export interface RiskZoneSummary {
  safe_rooms_count: number;
  warning_rooms_count: number;
  danger_rooms_count: number;
  total_blocked_nodes: number;
  total_blocked_exits: number;
  active_fires_count: number;
  highest_temperature_c: number;
}

export interface SimulationState {
  simulation_time_sec: number;
  is_running: boolean;
  active_scenario_id?: string | null;
  primary_incident?: Incident | null;
  secondary_incidents: Incident[];
  active_hazards: string[];
  room_states: Record<string, RoomHazardState>;
  blocked_node_ids: string[];
  blocked_edge_ids: string[];
  blocked_exit_ids: string[];
  events: HazardEvent[];
  risk_summary: RiskZoneSummary;
}
