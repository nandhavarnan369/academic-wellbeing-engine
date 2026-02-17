import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../common/Toast';
import { StatsCard } from './StatsCard';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Loader } from '../common/Loader';
import { academicService } from '../../services/academic.service';
import { wellnessService } from '../../services/wellness.service';
import { insightsService } from '../../services/insights.service';
import { BookOpen, Activity, TrendingUp, FileText, AlertTriangle, Heart, Plus } from 'lucide-react';
import { AcademicStats } from '../../types/academic.types';
import { WellnessStats } from '../../types/wellness.types';
import { InsightReport } from '../../types/insights.types';

interface StudentDashboardProps {
  onNavigate: (page: string) => void;
}

export const StudentDashboard = ({ onNavigate }: StudentDashboardProps) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [academicStats, setAcademicStats] = useState<AcademicStats | null>(null);
  const [wellnessStats, setWellnessStats] = useState<WellnessStats | null>(null);
  const [latestInsight, setLatestInsight] = useState<InsightReport | null>(null);
  const [generatingInsights, setGeneratingInsights] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [academic, wellness, insight] = await Promise.all([
        academicService.getStats(),
        wellnessService.getStats(),
        insightsService.getLatestReport(),
      ]);

      setAcademicStats(academic);
      setWellnessStats(wellness);
      setLatestInsight(insight);
    } catch (error: any) {
      showToast(error.message || 'Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInsights = async () => {
    setGeneratingInsights(true);
    try {
      const report = await insightsService.generateInsights();
      setLatestInsight(report);
      showToast('Insights generated successfully!', 'success');
    } catch (error: any) {
      showToast(error.message || 'Failed to generate insights', 'error');
    } finally {
      setGeneratingInsights(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  const wellnessScore = wellnessStats
    ? Math.round(((10 - wellnessStats.avg_stress) / 10 + wellnessStats.avg_sleep / 10) * 50)
    : 0;

  const getRiskColor = (risk?: string) => {
    switch (risk) {
      case 'high': return 'red';
      case 'medium': return 'amber';
      case 'low': return 'green';
      default: return 'blue';
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-gray-600 mt-1">Here's your academic well-being overview</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Current GPA"
          value={academicStats?.average_gpa.toFixed(2) || '0.00'}
          icon={<BookOpen className="w-6 h-6" />}
          color="blue"
        />
        <StatsCard
          title="Burnout Risk"
          value={latestInsight?.burnout_risk.toUpperCase() || 'N/A'}
          icon={<AlertTriangle className="w-6 h-6" />}
          color={getRiskColor(latestInsight?.burnout_risk)}
        />
        <StatsCard
          title="Wellness Score"
          value={`${wellnessScore}%`}
          icon={<Heart className="w-6 h-6" />}
          color="green"
        />
        <StatsCard
          title="Total Records"
          value={academicStats?.total_courses || 0}
          icon={<FileText className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            Quick Actions
          </h2>
          <div className="space-y-3">
            <Button
              fullWidth
              variant="primary"
              onClick={() => onNavigate('academic')}
            >
              <Plus className="w-4 h-4 mr-2 inline" />
              Add Academic Record
            </Button>
            <Button
              fullWidth
              variant="secondary"
              onClick={() => onNavigate('wellness')}
            >
              <Plus className="w-4 h-4 mr-2 inline" />
              Log Wellness Data
            </Button>
            <Button
              fullWidth
              variant="ghost"
              onClick={handleGenerateInsights}
              loading={generatingInsights}
            >
              <TrendingUp className="w-4 h-4 mr-2 inline" />
              Generate New Insights
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Latest Insights</h2>
          {latestInsight ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Risk Score</span>
                <span className="font-semibold">{latestInsight.risk_score.toFixed(0)}/100</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Academic Status</span>
                <span className="font-semibold">{latestInsight.academic_status}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">Wellness Status</span>
                <span className="font-semibold">{latestInsight.wellness_status}</span>
              </div>
              <Button
                fullWidth
                variant="ghost"
                onClick={() => onNavigate('analytics')}
              >
                View Full Analytics
              </Button>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">No insights generated yet</p>
              <Button onClick={handleGenerateInsights} loading={generatingInsights}>
                Generate First Insight
              </Button>
            </div>
          )}
        </Card>
      </div>

      {latestInsight && latestInsight.recommendations.length > 0 && (
        <Card>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recommendations</h2>
          <ul className="space-y-2">
            {latestInsight.recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-blue-600 mt-1">•</span>
                <span className="text-gray-700">{rec}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
};
