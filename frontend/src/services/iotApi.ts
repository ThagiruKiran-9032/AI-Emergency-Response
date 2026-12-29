import { IoTSensor, HVACState, ReplayState } from '../types/iot';

const API_BASE = '/api/iot';

export async function fetchIoTSensors(): Promise<IoTSensor[]> {
  const response = await fetch(`${API_BASE}/sensors`);
  if (!response.ok) {
    throw new Error(`Failed to fetch IoT sensors: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchHVACState(): Promise<HVACState> {
  const response = await fetch(`${API_BASE}/hvac`);
  if (!response.ok) {
    throw new Error(`Failed to fetch HVAC state: ${response.statusText}`);
  }
  return response.json();
}

export async function updateHVACControls(params: {
  exhaust_fans?: boolean;
  fan_speed?: number;
  fire_doors?: boolean;
}): Promise<HVACState> {
  const response = await fetch(`${API_BASE}/hvac/control`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  if (!response.ok) {
    throw new Error(`Failed to update HVAC controls: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchReplayTimeline(): Promise<ReplayState> {
  const response = await fetch(`${API_BASE}/replay/timeline`);
  if (!response.ok) {
    throw new Error(`Failed to fetch replay timeline: ${response.statusText}`);
  }
  return response.json();
}
