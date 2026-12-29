export interface TrappedLocator {
  id: string;
  room_id: string;
  room_name: string;
  block_id: string;
  occupant_count: number;
  vulnerable_count: number;
  danger_level: 'CRITICAL' | 'HIGH' | 'MODERATE';
  recommended_entry_point: string;
}

export interface ResponderTask {
  id: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: string;
  title: string;
  description: string;
  target_room_name: string;
  is_completed: boolean;
}

export interface WebhookPayload {
  webhook_type: string;
  status: string;
  destination: string;
  payload_summary: string;
  timestamp: string;
}

export interface DispatchSummary {
  threat_level: string;
  active_responder_tasks: ResponderTask[];
  trapped_locators: TrappedLocator[];
  webhooks_history: WebhookPayload[];
}
