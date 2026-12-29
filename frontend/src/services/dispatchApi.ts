import { DispatchSummary, WebhookPayload } from '../types/dispatch';

const API_BASE = '/api/dispatch';

export async function fetchDispatchSummary(): Promise<DispatchSummary> {
  const response = await fetch(`${API_BASE}/summary`);
  if (!response.ok) {
    throw new Error(`Failed to fetch dispatch summary: ${response.statusText}`);
  }
  return response.json();
}

export async function completeResponderTask(taskId: string): Promise<DispatchSummary> {
  const response = await fetch(`${API_BASE}/task/complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task_id: taskId }),
  });
  if (!response.ok) {
    throw new Error(`Failed to complete task: ${response.statusText}`);
  }
  return response.json();
}

export async function triggerExternalWebhook(webhookType: string = '911_DISPATCH'): Promise<WebhookPayload> {
  const response = await fetch(`${API_BASE}/webhook/trigger`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ webhook_type: webhookType }),
  });
  if (!response.ok) {
    throw new Error(`Failed to trigger webhook: ${response.statusText}`);
  }
  return response.json();
}
