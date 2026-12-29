export interface Point {
  x: number;
  y: number;
}

export interface Door {
  id: string;
  name: string;
  x: number;
  y: number;
  connects_to_node?: string;
}

export interface Room {
  id: string;
  name: string;
  code: string;
  block_id: string;
  floor: number;
  x: number;
  y: number;
  width: number;
  height: number;
  capacity: number;
  current_occupancy: number;
  hazard_status: 'safe' | 'warning' | 'danger';
  hazard_type?: string | null;
  doors: Door[];
  color?: string;
}

export interface Block {
  id: string;
  name: string;
  code: string;
  floors: number;
  description: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  rooms: string[];
}

export interface Exit {
  id: string;
  name: string;
  code: string;
  x: number;
  y: number;
  capacity_per_min: number;
  is_blocked: boolean;
  block_id?: string | null;
}

export interface GraphNode {
  id: string;
  label: string;
  node_type: 'room' | 'corridor' | 'staircase' | 'exit';
  x: number;
  y: number;
  floor: number;
  block_id?: string | null;
  room_id?: string | null;
  hazard_level: number;
}

export interface GraphEdge {
  id: string;
  from_node: string;
  to_node: string;
  distance: number;
  is_blocked: boolean;
  risk_weight: number;
}

export interface CampusMap {
  id: string;
  name: string;
  width: number;
  height: number;
  blocks: Block[];
  rooms: Room[];
  exits: Exit[];
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface MapSummary {
  map_id: string;
  name: string;
  dimensions: { width: number; height: number };
  total_blocks: number;
  total_rooms: number;
  total_exits: number;
  total_nodes: number;
  total_edges: number;
  total_capacity: number;
  total_occupancy: number;
  occupancy_rate_pct: number;
}
