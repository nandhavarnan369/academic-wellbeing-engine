import { supabase } from './api';
import { InsightReport, AdminStats, HighRiskStudent } from '../types/insights.types';
import { academicService } from './academic.service';
import { wellnessService } from './wellness.service';

export const insightsService = {
  async generateInsights(): Promise<InsightReport> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const [academicRecords, wellnessRecords, academicStats, wellnessStats] = await Promise.all([
      academicService.getAll(),
      wellnessService.getAll(30),
      academicService.getStats(),
      wellnessService.getStats(),
    ]);

    const insights = this.calculateInsights(
      academicRecords,
      wellnessRecords,
      academicStats,
      wellnessStats
    );

    const { data, error } = await supabase
      .from('insights_reports')
      .insert([{ ...insights, user_id: user.id }])
      .select()
      .single();

    if (error) throw error;
    return data as InsightReport;
  },

  calculateInsights(
    academicRecords: any[],
    wellnessRecords: any[],
    academicStats: any,
    wellnessStats: any
  ) {
    let riskScore = 0;
    const recommendations: string[] = [];
    const keyInsights: string[] = [];

    if (academicStats.average_gpa < 2.5) {
      riskScore += 25;
      recommendations.push('Consider seeking academic tutoring or study groups');
      keyInsights.push('Academic performance is below average');
    } else if (academicStats.average_gpa >= 3.5) {
      keyInsights.push('Excellent academic performance');
    }

    if (academicStats.average_attendance < 80) {
      riskScore += 15;
      recommendations.push('Improve class attendance for better academic outcomes');
      keyInsights.push('Low attendance rate detected');
    }

    if (wellnessStats.avg_stress >= 7) {
      riskScore += 30;
      recommendations.push('High stress levels detected. Consider stress management techniques');
      keyInsights.push('Stress levels are concerning');
    }

    if (wellnessStats.avg_sleep < 6) {
      riskScore += 20;
      recommendations.push('Increase sleep duration to at least 7-8 hours per night');
      keyInsights.push('Insufficient sleep affecting well-being');
    }

    if (wellnessStats.avg_exercise < 20) {
      riskScore += 10;
      recommendations.push('Incorporate at least 30 minutes of daily exercise');
      keyInsights.push('Low physical activity levels');
    }

    const recentWellness = wellnessRecords.slice(0, 7);
    const recentHighStress = recentWellness.filter(r => r.stress_level >= 8).length;
    if (recentHighStress >= 5) {
      riskScore += 20;
      recommendations.push('Persistent high stress - consider counseling services');
      keyInsights.push('Recent spike in stress levels');
    }

    if (recommendations.length === 0) {
      recommendations.push('Maintain your current healthy balance');
      recommendations.push('Continue regular wellness tracking');
      keyInsights.push('Overall well-being is good');
    }

    const burnoutRisk = riskScore >= 60 ? 'high' : riskScore >= 30 ? 'medium' : 'low';

    const academicStatus =
      academicStats.average_gpa >= 3.5 ? 'Excellent' :
      academicStats.average_gpa >= 3.0 ? 'Good' :
      academicStats.average_gpa >= 2.5 ? 'Satisfactory' : 'Needs Improvement';

    const wellnessStatus =
      wellnessStats.avg_stress <= 5 && wellnessStats.avg_sleep >= 7 ? 'Excellent' :
      wellnessStats.avg_stress <= 7 && wellnessStats.avg_sleep >= 6 ? 'Good' :
      'Needs Attention';

    return {
      burnout_risk: burnoutRisk,
      risk_score: Math.min(riskScore, 100),
      academic_status: academicStatus,
      wellness_status: wellnessStatus,
      recommendations,
      key_insights: keyInsights,
    };
  },

  async getAllReports(): Promise<InsightReport[]> {
    const { data, error } = await supabase
      .from('insights_reports')
      .select('*')
      .order('generated_at', { ascending: false });

    if (error) throw error;
    return data as InsightReport[];
  },

  async getLatestReport(): Promise<InsightReport | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('insights_reports')
      .select('*')
      .eq('user_id', user.id)
      .order('generated_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    return data as InsightReport | null;
  },

  async getAdminStats(): Promise<AdminStats> {
    const [studentsResult, reportsResult, highRiskResult] = await Promise.all([
      supabase.from('users').select('id', { count: 'exact' }).eq('role', 'student'),
      supabase.from('insights_reports').select('id', { count: 'exact' }),
      supabase.from('insights_reports').select('id', { count: 'exact' }).eq('burnout_risk', 'high'),
    ]);

    const today = new Date().toISOString().split('T')[0];
    const { count: activeCount } = await supabase
      .from('wellness_records')
      .select('id', { count: 'exact' })
      .eq('date', today);

    return {
      total_students: studentsResult.count || 0,
      high_risk_count: highRiskResult.count || 0,
      active_today: activeCount || 0,
      total_reports: reportsResult.count || 0,
    };
  },

  async getHighRiskStudents(): Promise<HighRiskStudent[]> {
    const { data, error } = await supabase
      .from('insights_reports')
      .select(`
        id,
        user_id,
        risk_score,
        burnout_risk,
        generated_at,
        users!inner(id, full_name, email)
      `)
      .eq('burnout_risk', 'high')
      .order('risk_score', { ascending: false })
      .limit(10);

    if (error) throw error;

    return (data || []).map((item: any) => ({
      id: item.user_id,
      full_name: item.users.full_name,
      email: item.users.email,
      risk_score: item.risk_score,
      burnout_risk: item.burnout_risk,
      last_updated: item.generated_at,
    }));
  },
};
