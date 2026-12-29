export interface TacticalDirective {
  id: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'FIRE_SUPPRESSION' | 'CROWD_EVACUATION' | 'RESCUE_ASSISTANCE' | 'BOTTLENECK_MANAGEMENT';
  title: string;
  description: string;
  target_block_id?: string | null;
  target_room_id?: string | null;
  is_completed: boolean;
}

export interface EmergencyAlert {
  id: string;
  timestamp: string;
  alert_type: 'GENERAL_ANNOUNCEMENT' | 'HAZARD_WARNING' | 'CRITICAL_EVACUATION';
  threat_level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  title: string;
  message: string;
  recommended_exit_name?: string | null;
  is_active: boolean;
}

export interface AISituationAnalysis {
  timestamp: string;
  threat_level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  threat_score_pct: number;
  situation_summary: string;
  primary_hazard_location?: string | null;
  active_fires_count: number;
  trapped_occupants_count: number;
  vulnerable_at_risk_count: number;
  recommended_global_exit: string;
  directives: TacticalDirective[];
  public_broadcast: EmergencyAlert;
}
