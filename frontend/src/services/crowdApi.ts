import { CrowdState } from '../types/crowd';

const API_BASE = '/api/crowd';

export async function fetchCrowdState(): Promise<CrowdState> {
  const response = await fetch(`${API_BASE}/state`);
  if (!response.ok) {
    throw new Error(`Failed to fetch crowd state: ${response.statusText}`);
  }
  return response.json();
}

export async function stepCrowdClock(deltaSec: number = 5): Promise<CrowdState> {
  const response = await fetch(`${API_BASE}/step?delta_sec=${deltaSec}`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`Failed to step crowd: ${response.statusText}`);
  }
  return response.json();
}

export async function resetCrowdEnvironment(): Promise<CrowdState> {
  const response = await fetch(`${API_BASE}/reset`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`Failed to reset crowd: ${response.statusText}`);
  }
  return response.json();
}
