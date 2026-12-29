import { AISituationAnalysis, EmergencyAlert } from '../types/ai';

const API_BASE = '/api/ai';

export async function fetchAISituationAnalysis(): Promise<AISituationAnalysis> {
  const response = await fetch(`${API_BASE}/analysis`);
  if (!response.ok) {
    throw new Error(`Failed to fetch AI situation analysis: ${response.statusText}`);
  }
  return response.json();
}

export async function triggerPublicBroadcastAlert(message?: string): Promise<EmergencyAlert> {
  const response = await fetch(`${API_BASE}/broadcast`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  if (!response.ok) {
    throw new Error(`Failed to trigger broadcast alert: ${response.statusText}`);
  }
  return response.json();
}
