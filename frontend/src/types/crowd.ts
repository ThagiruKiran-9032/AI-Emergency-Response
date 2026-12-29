export interface Agent {
  id: string;
  name: string;
  room_id: string;
  block_id: string;
  x: number;
  y: number;
  target_node_id?: string | null;
  target_exit_id?: string | null;
  speed_mps: number;
  state: 'calm' | 'evacuating' | 'panicked' | 'trapped' | 'safe_outside';
  panic_level: number;
  vulnerability: 'standard' | 'mobility_impaired' | 'elderly' | 'injured';
  is_safe: boolean;
  is_trapped: boolean;
}

export interface RoomDensity {
  room_id: string;
  room_name: string;
  occupant_count: number;
  area_sqm: number;
  density_people_sqm: number;
  is_congested: boolean;
}

export interface BottleneckAlert {
  id: string;
  location_name: string;
  location_type: 'door' | 'corridor' | 'staircase' | 'exit';
  x: number;
  y: number;
  occupants_waiting: number;
  severity: 'warning' | 'critical';
}

export interface CrowdSummary {
  total_occupants: number;
  calm_count: number;
  evacuating_count: number;
  panicked_count: number;
  trapped_count: number;
  safe_outside_count: number;
  vulnerable_count: number;
  average_panic_pct: number;
  active_bottlenecks_count: number;
  evacuation_completion_pct: number;
}

export interface CrowdState {
  agents: Agent[];
  room_densities: Record<string, RoomDensity>;
  bottlenecks: BottleneckAlert[];
  summary: CrowdSummary;
}
