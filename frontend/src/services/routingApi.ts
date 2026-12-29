import { RoutingResponse, EvacuationPath } from '../types/routing';

const API_BASE = '/api/routing';

export async function fetchEvacuationPaths(): Promise<RoutingResponse> {
  const response = await fetch(`${API_BASE}/paths`);
  if (!response.ok) {
    throw new Error(`Failed to fetch evacuation paths: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchRoomRoute(roomId: string): Promise<{ primary: EvacuationPath | null; alternate: EvacuationPath | null }> {
  const response = await fetch(`${API_BASE}/room/${roomId}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch room route: ${response.statusText}`);
  }
  return response.json();
}
