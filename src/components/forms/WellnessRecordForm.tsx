import { useState, FormEvent, useEffect } from 'react';
import { useToast } from '../common/Toast';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { wellnessService } from '../../services/wellness.service';
import { Mood, WellnessRecord } from '../../types/wellness.types';
import { ArrowLeft, Trash2 } from 'lucide-react';

interface WellnessRecordFormProps {
  onBack: () => void;
}

export const WellnessRecordForm = ({ onBack }: WellnessRecordFormProps) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<WellnessRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    stress_level: 5,
    sleep_hours: 7,
    exercise_mins: 30,
    mood: 'neutral' as Mood,
    notes: '',
  });

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    setLoadingRecords(true);
    try {
      const data = await wellnessService.getAll(30);
      setRecords(data);
    } catch (error: any) {
      showToast(error.message || 'Failed to load records', 'error');
    } finally {
      setLoadingRecords(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await wellnessService.create(formData);
      showToast('Wellness record logged successfully!', 'success');
      setFormData({
        date: new Date().toISOString().split('T')[0],
        stress_level: 5,
        sleep_hours: 7,
        exercise_mins: 30,
        mood: 'neutral',
        notes: '',
      });
      loadRecords();
    } catch (error: any) {
      showToast(error.message || 'Failed to log record', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      await wellnessService.delete(id);
      showToast('Record deleted successfully', 'success');
      loadRecords();
    } catch (error: any) {
      showToast(error.message || 'Failed to delete record', 'error');
    }
  };

  const moodOptions: Mood[] = ['happy', 'neutral', 'sad', 'anxious', 'stressed'];
  const moodEmojis = {
    happy: '😊',
    neutral: '😐',
    sad: '😢',
    anxious: '😰',
    stressed: '😫',
  };

  const getStressColor = (level: number) => {
    if (level <= 3) return 'text-green-600';
    if (level <= 6) return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      <Card>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Log Wellness Data</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="date"
              label="Date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              max={new Date().toISOString().split('T')[0]}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stress Level (1-10)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.stress_level}
                  onChange={(e) => setFormData({ ...formData, stress_level: parseInt(e.target.value) })}
                  className="flex-1"
                />
                <span className={`font-bold text-lg w-8 ${getStressColor(formData.stress_level)}`}>
                  {formData.stress_level}
                </span>
              </div>
            </div>

            <Input
              type="number"
              label="Sleep Hours"
              step="0.5"
              min="0"
              max="24"
              value={formData.sleep_hours}
              onChange={(e) => setFormData({ ...formData, sleep_hours: parseFloat(e.target.value) })}
              required
            />

            <Input
              type="number"
              label="Exercise (minutes)"
              min="0"
              value={formData.exercise_mins}
              onChange={(e) => setFormData({ ...formData, exercise_mins: parseInt(e.target.value) })}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mood
              </label>
              <select
                value={formData.mood}
                onChange={(e) => setFormData({ ...formData, mood: e.target.value as Mood })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {moodOptions.map(mood => (
                  <option key={mood} value={mood}>
                    {moodEmojis[mood]} {mood.charAt(0).toUpperCase() + mood.slice(1)}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Any additional notes about your day..."
              />
            </div>
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Log Wellness Data
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Wellness Records</h2>

        {loadingRecords ? (
          <p className="text-center py-8 text-gray-600">Loading records...</p>
        ) : records.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Stress</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Sleep</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Exercise</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Mood</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-semibold ${getStressColor(record.stress_level)}`}>
                        {record.stress_level}/10
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">{record.sleep_hours}h</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{record.exercise_mins}m</td>
                    <td className="px-4 py-3 text-sm">
                      {moodEmojis[record.mood]} {record.mood}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-600">No wellness records yet</p>
            <p className="text-sm text-gray-500 mt-1">Start tracking your wellness using the form above</p>
          </div>
        )}
      </Card>
    </div>
  );
};
