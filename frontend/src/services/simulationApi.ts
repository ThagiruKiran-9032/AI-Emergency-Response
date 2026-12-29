import { SimulationState, HazardTriggerRequest } from '../types/simulation';

const API_BASE = '/api/simulation';

export async function fetchSimulationState(): Promise<SimulationState> {
  const response = await fetch(`${API_BASE}/state`);
  if (!response.ok) {
    throw new Error(`Failed to fetch simulation state: ${response.statusText}`);
  }
  return response.json();
}

export async function triggerEmergencyHazard(req: HazardTriggerRequest): Promise<SimulationState> {
  const response = await fetch(`${API_BASE}/trigger`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!response.ok) {
    throw new Error(`Failed to trigger hazard: ${response.statusText}`);
  }
  return response.json();
}

export async function stepSimulationClock(deltaSec: number = 5): Promise<SimulationState> {
  const response = await fetch(`${API_BASE}/step?delta_sec=${deltaSec}`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`Failed to step simulation: ${response.statusText}`);
  }
  return response.json();
}

export async function resetSimulationEnvironment(): Promise<SimulationState> {
  const response = await fetch(`${API_BASE}/reset`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`Failed to reset simulation: ${response.statusText}`);
  }
  return response.json();
}
