import { DroneFleetStatus } from '../types/drone';

const API_BASE = '/api/drones';

export async function fetchDroneFleetStatus(): Promise<DroneFleetStatus> {
  const response = await fetch(`${API_BASE}/status`);
  if (!response.ok) {
    throw new Error(`Failed to fetch drone fleet status: ${response.statusText}`);
  }
  return response.json();
}

export async function dispatchDrone(droneId: string, targetRoomId: string): Promise<DroneFleetStatus> {
  const response = await fetch(`${API_BASE}/dispatch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ drone_id: droneId, target_room_id: targetRoomId }),
  });
  if (!response.ok) {
    throw new Error(`Failed to dispatch drone: ${response.statusText}`);
  }
  return response.json();
}
