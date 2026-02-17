import { useEffect, useState } from 'react';
import { useToast } from '../common/Toast';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Loader } from '../common/Loader';
import { academicService } from '../../services/academic.service';
import { wellnessService } from '../../services/wellness.service';
import { insightsService } from '../../services/insights.service';
import { ArrowLeft, TrendingUp, Brain, AlertCircle } from 'lucide-react';
import { InsightReport } from '../../types/insights.types';
import { AcademicRecord } from '../../types/academic.types';
import { WellnessRecord } from '../../types/wellness.types';

interface AnalyticsPageProps {
  onBack: () => void;
}

export const AnalyticsPage = ({ onBack }: AnalyticsPageProps) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [latestInsight, setLatestInsight] = useState<InsightReport | null>(null);
  const [academicRecords, setAcademicRecords] = useState<AcademicRecord[]>([]);
  const [wellnessRecords, setWellnessRecords] = useState<WellnessRecord[]>([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const [insight, academic, wellness] = await Promise.all([
        insightsService.getLatestReport(),
        academicService.getAll(),
        wellnessService.getAll(30),
      ]);

      setLatestInsight(insight);
      setAcademicRecords(academic);
      setWellnessRecords(wellness);
    } catch (error: any) {
      showToast(error.message || 'Failed to load analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  const getRiskBadgeColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-amber-100 text-amber-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateGPATrend = () => {
    if (academicRecords.length < 2) return null;
    const recent = academicRecords.slice(0, 5);
    const gpas = recent.map(r => r.gpa);
    const trend = gpas[0] - gpas[gpas.length - 1];
    return trend;
  };

  const calculateStressTrend = () => {
    if (wellnessRecords.length < 2) return null;
    const recent = wellnessRecords.slice(0, 7);
    const stress = recent.map(r => r.stress_level);
    const avgRecent = stress.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
    const avgOlder = stress.slice(3).reduce((a, b) => a + b, 0) / stress.slice(3).length;
    return avgRecent - avgOlder;
  };

  const gpaTrend = calculateGPATrend();
  const stressTrend = calculateStressTrend();

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900">Your Analytics & Insights</h1>
        <p className="text-gray-600 mt-1">Comprehensive view of your academic and wellness data</p>
      </div>

      {latestInsight ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <h3 className="font-semibold text-gray-900">Burnout Risk</h3>
              </div>
              <div className="mt-3">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getRiskBadgeColor(latestInsight.burnout_risk)}`}>
                  {latestInsight.burnout_risk.toUpperCase()}
                </span>
                <p className="text-2xl font-bold text-gray-900 mt-2">
                  {latestInsight.risk_score.toFixed(0)}/100
                </p>
              </div>
            </Card>

            <Card>
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900">Academic Status</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-3">
                {latestInsight.academic_status}
              </p>
              {gpaTrend !== null && (
                <p className={`text-sm mt-2 ${gpaTrend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {gpaTrend > 0 ? '↑' : '↓'} {Math.abs(gpaTrend).toFixed(2)} GPA trend
                </p>
              )}
            </Card>

            <Card>
              <div className="flex items-center gap-3 mb-2">
                <Brain className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-gray-900">Wellness Status</h3>
              </div>
              <p className="text-2xl font-bold text-gray-900 mt-3">
                {latestInsight.wellness_status}
              </p>
              {stressTrend !== null && (
                <p className={`text-sm mt-2 ${stressTrend < 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {stressTrend < 0 ? '↓' : '↑'} {Math.abs(stressTrend).toFixed(1)} stress trend
                </p>
              )}
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-blue-600" />
                Key Insights
              </h2>
              <ul className="space-y-3">
                {latestInsight.key_insights.map((insight, index) => (
                  <li key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                    <span className="text-blue-600 font-bold mt-0.5">•</span>
                    <span className="text-gray-700">{insight}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                Recommendations
              </h2>
              <ul className="space-y-3">
                {latestInsight.recommendations.map((rec, index) => (
                  <li key={index} className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                    <span className="text-green-600 font-bold mt-0.5">✓</span>
                    <span className="text-gray-700">{rec}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Academic Performance</h2>
              <div className="space-y-4">
                {academicRecords.slice(0, 5).map((record, index) => (
                  <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{record.course_name}</p>
                      <p className="text-sm text-gray-600">{record.semester}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg text-gray-900">{record.grade}</p>
                      <p className="text-sm text-gray-600">{record.gpa.toFixed(2)} GPA</p>
                    </div>
                  </div>
                ))}
                {academicRecords.length === 0 && (
                  <p className="text-center py-8 text-gray-600">No academic records yet</p>
                )}
              </div>
            </Card>

            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Wellness Tracking</h2>
              <div className="space-y-4">
                {wellnessRecords.slice(0, 5).map((record) => (
                  <div key={record.id} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-gray-600">
                        {new Date(record.date).toLocaleDateString()}
                      </p>
                      <span className="text-sm font-medium">
                        Stress: {record.stress_level}/10
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
                      <span>Sleep: {record.sleep_hours}h</span>
                      <span>Exercise: {record.exercise_mins}m</span>
                      <span>Mood: {record.mood}</span>
                    </div>
                  </div>
                ))}
                {wellnessRecords.length === 0 && (
                  <p className="text-center py-8 text-gray-600">No wellness records yet</p>
                )}
              </div>
            </Card>
          </div>

          <Card className="bg-blue-50 border border-blue-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Report Generated</h3>
                <p className="text-sm text-blue-800">
                  This report was generated on{' '}
                  {new Date(latestInsight.generated_at).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>
        </>
      ) : (
        <Card>
          <div className="text-center py-12">
            <Brain className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Insights Yet</h2>
            <p className="text-gray-600 mb-6">
              Generate your first insight report to see your analytics
            </p>
            <Button onClick={onBack}>Go to Dashboard</Button>
          </div>
        </Card>
      )}
    </div>
  );
};
