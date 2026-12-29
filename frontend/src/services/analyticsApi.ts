import { PredictiveAnalytics, AuditExportResponse } from '../types/analytics';

const API_BASE = '/api/analytics';

export async function fetchPredictiveAnalytics(): Promise<PredictiveAnalytics> {
  const response = await fetch(`${API_BASE}/predictive`);
  if (!response.ok) {
    throw new Error(`Failed to fetch predictive analytics: ${response.statusText}`);
  }
  return response.json();
}

export async function exportCSVAuditLog(): Promise<AuditExportResponse> {
  const response = await fetch(`${API_BASE}/export/csv`);
  if (!response.ok) {
    throw new Error(`Failed to export CSV audit log: ${response.statusText}`);
  }
  return response.json();
}
