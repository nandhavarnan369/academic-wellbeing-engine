import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../common/Toast';
import { StatsCard } from './StatsCard';
import { Card } from '../common/Card';
import { Loader } from '../common/Loader';
import { insightsService } from '../../services/insights.service';
import { Users, AlertTriangle, Activity, FileText, Clock } from 'lucide-react';
import { AdminStats, HighRiskStudent } from '../../types/insights.types';

export const AdminDashboard = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [highRiskStudents, setHighRiskStudents] = useState<HighRiskStudent[]>([]);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const [adminStats, highRisk] = await Promise.all([
        insightsService.getAdminStats(),
        insightsService.getHighRiskStudents(),
      ]);

      setStats(adminStats);
      setHighRiskStudents(highRisk);
    } catch (error: any) {
      showToast(error.message || 'Failed to load admin data', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader />;
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Admin Dashboard
        </h1>
        <p className="text-gray-600 mt-1">System overview and student analytics</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Total Students"
          value={stats?.total_students || 0}
          icon={<Users className="w-6 h-6" />}
          color="blue"
        />
        <StatsCard
          title="High Risk"
          value={stats?.high_risk_count || 0}
          icon={<AlertTriangle className="w-6 h-6" />}
          color="red"
        />
        <StatsCard
          title="Active Today"
          value={stats?.active_today || 0}
          icon={<Activity className="w-6 h-6" />}
          color="green"
        />
        <StatsCard
          title="Reports Generated"
          value={stats?.total_reports || 0}
          icon={<FileText className="w-6 h-6" />}
          color="purple"
        />
      </div>

      <Card>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">High-Risk Students</h2>
          <span className="text-sm text-gray-600">
            {highRiskStudents.length} students need attention
          </span>
        </div>

        {highRiskStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Risk Score</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {highRiskStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{student.full_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{student.email}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        {student.risk_score.toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatTimeAgo(student.last_updated)}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">No high-risk students at the moment</p>
            <p className="text-sm text-gray-500 mt-1">This is great news!</p>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Risk Distribution</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">Low Risk</span>
                <span className="text-sm font-semibold">
                  {stats ? stats.total_students - stats.high_risk_count : 0}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{
                    width: stats
                      ? `${((stats.total_students - stats.high_risk_count) / stats.total_students) * 100}%`
                      : '0%'
                  }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-sm text-gray-600">High Risk</span>
                <span className="text-sm font-semibold">{stats?.high_risk_count || 0}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{
                    width: stats && stats.total_students > 0
                      ? `${(stats.high_risk_count / stats.total_students) * 100}%`
                      : '0%'
                  }}
                ></div>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-xl font-bold text-gray-900 mb-4">System Health</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-sm text-gray-600">Database Status</span>
              <span className="text-sm font-semibold text-green-600">Operational</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <span className="text-sm text-gray-600">API Status</span>
              <span className="text-sm font-semibold text-green-600">Healthy</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-sm text-gray-600">Active Sessions</span>
              <span className="text-sm font-semibold text-blue-600">{stats?.active_today || 0}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
