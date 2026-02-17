export type BurnoutRisk = 'low' | 'medium' | 'high';

export interface InsightReport {
  id: string;
  user_id: string;
  burnout_risk: BurnoutRisk;
  risk_score: number;
  academic_status: string;
  wellness_status: string;
  recommendations: string[];
  key_insights: string[];
  generated_at: string;
  created_at: string;
}

export interface AdminStats {
  total_students: number;
  high_risk_count: number;
  active_today: number;
  total_reports: number;
}

export interface HighRiskStudent {
  id: string;
  full_name: string;
  email: string;
  risk_score: number;
  burnout_risk: BurnoutRisk;
  last_updated: string;
}
