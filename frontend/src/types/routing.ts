export interface RouteNodePoint {
  node_id: string;
  label: string;
  x: number;
  y: number;
  is_blocked: boolean;
  hazard_level: number;
}

export interface EvacuationPath {
  room_id: string;
  room_name: string;
  block_id: string;
  target_exit_id: string;
  target_exit_name: string;
  route_type: 'primary' | 'alternate' | 'fallback' | 'blocked';
  is_blocked: boolean;
  total_distance_m: number;
  total_risk_score: number;
  est_evacuation_time_sec: number;
  path_nodes: RouteNodePoint[];
}

export interface SafestExitRank {
  exit_id: string;
  exit_name: string;
  exit_code: string;
  block_id?: string | null;
  is_blocked: boolean;
  capacity_per_min: number;
  safety_score_pct: number;
  distance_from_fire_m: number;
  active_queue_count: number;
}

export interface RoutingResponse {
  primary_paths: EvacuationPath[];
  alternate_paths: EvacuationPath[];
  fallback_paths?: EvacuationPath[];
  safest_exits: SafestExitRank[];
  recommended_global_exit: string;
}
