import { WhatIfRequest, WhatIfResult, CVFeedFrame, IncidentReport } from '../types/report';

const API_BASE = '/api/reports';

export async function runWhatIfSandbox(req: WhatIfRequest): Promise<WhatIfResult> {
  const response = await fetch(`${API_BASE}/what-if`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!response.ok) {
    throw new Error(`Failed to run What-If sandbox: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchCVFeeds(): Promise<CVFeedFrame[]> {
  const response = await fetch(`${API_BASE}/cv-feeds`);
  if (!response.ok) {
    throw new Error(`Failed to fetch CV feeds: ${response.statusText}`);
  }
  return response.json();
}

export async function generateIncidentReport(): Promise<IncidentReport> {
  const response = await fetch(`${API_BASE}/generate`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error(`Failed to generate incident report: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchLatestIncidentReport(): Promise<IncidentReport> {
  const response = await fetch(`${API_BASE}/latest`);
  if (!response.ok) {
    throw new Error(`Failed to fetch latest report: ${response.statusText}`);
  }
  return response.json();
}
