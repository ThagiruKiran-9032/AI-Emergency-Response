export interface IoTSensor {
  id: string;
  code: string;
  sensor_type: 'THERMAL' | 'OPTICAL_SMOKE' | 'TOXIC_GAS' | 'OCCUPANCY_RADAR';
  room_id?: string | null;
  location_name: string;
  x: number;
  y: number;
  current_reading: number;
  unit: string;
  battery_pct: number;
  status: 'ONLINE' | 'WARNING' | 'CRITICAL' | 'OFFLINE';
}

export interface HVACState {
  exhaust_fans_active: boolean;
  fan_speed_pct: number;
  fire_doors_sealed: boolean;
  duct_isolation_active: boolean;
}

export interface SimulationSnapshot {
  step_sec: number;
  timestamp: string;
  simulation_state: Record<string, any>;
  crowd_summary: Record<string, any>;
  threat_level: string;
}

export interface ReplayState {
  snapshots: SimulationSnapshot[];
  max_step_sec: number;
  current_scrub_sec: number;
}
