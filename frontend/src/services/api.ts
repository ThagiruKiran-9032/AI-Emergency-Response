import { CampusMap, MapSummary } from '../types/map';

const API_BASE = '/api';

export async function fetchCampusMap(): Promise<CampusMap> {
  const response = await fetch(`${API_BASE}/map`);
  if (!response.ok) {
    throw new Error(`Failed to fetch campus map: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchMapSummary(): Promise<MapSummary> {
  const response = await fetch(`${API_BASE}/map/summary`);
  if (!response.ok) {
    throw new Error(`Failed to fetch map summary: ${response.statusText}`);
  }
  return response.json();
}

export async function checkBackendHealth(): Promise<{ status: string; phase: string }> {
  const response = await fetch(`${API_BASE}/health`);
  if (!response.ok) {
    throw new Error(`Health check failed: ${response.statusText}`);
  }
  return response.json();
}
