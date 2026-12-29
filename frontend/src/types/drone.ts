export interface DroneTelemetry {
  altitude_m: number;
  battery_pct: number;
  infrared_temp_c: number;
  camera_status: string;
  target_location_name: string;
}

export interface DronePatrol {
  id: string;
  code: string;
  drone_type: string;
  x: number;
  y: number;
  status: string;
  telemetry: DroneTelemetry;
}

export interface DroneFleetStatus {
  active_drones: DronePatrol[];
  total_area_scanned_pct: number;
  fleet_health: string;
}
