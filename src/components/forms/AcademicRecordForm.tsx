import { useState, FormEvent } from 'react';
import { useToast } from '../common/Toast';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { academicService } from '../../services/academic.service';
import { Grade, AcademicRecord } from '../../types/academic.types';
import { ArrowLeft, Trash2 } from 'lucide-react';

interface AcademicRecordFormProps {
  onBack: () => void;
}

export const AcademicRecordForm = ({ onBack }: AcademicRecordFormProps) => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [formData, setFormData] = useState({
    semester: '',
    course_name: '',
    credits: 3,
    grade: 'A' as Grade,
    gpa: 4.0,
    attendance: 100,
  });

  useState(() => {
    loadRecords();
  });

  const loadRecords = async () => {
    setLoadingRecords(true);
    try {
      const data = await academicService.getAll();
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
      await academicService.create(formData);
      showToast('Academic record added successfully!', 'success');
      setFormData({
        semester: '',
        course_name: '',
        credits: 3,
        grade: 'A',
        gpa: 4.0,
        attendance: 100,
      });
      loadRecords();
    } catch (error: any) {
      showToast(error.message || 'Failed to add record', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;

    try {
      await academicService.delete(id);
      showToast('Record deleted successfully', 'success');
      loadRecords();
    } catch (error: any) {
      showToast(error.message || 'Failed to delete record', 'error');
    }
  };

  const gradeOptions: Grade[] = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D', 'F'];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <Button variant="ghost" onClick={onBack}>
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Dashboard
      </Button>

      <Card>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Academic Record</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              type="text"
              label="Semester"
              placeholder="e.g., Fall 2024"
              value={formData.semester}
              onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
              required
            />

            <Input
              type="text"
              label="Course Name"
              placeholder="e.g., Data Structures"
              value={formData.course_name}
              onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
              required
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Credits
              </label>
              <input
                type="number"
                min="1"
                max="6"
                value={formData.credits}
                onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grade
              </label>
              <select
                value={formData.grade}
                onChange={(e) => setFormData({ ...formData, grade: e.target.value as Grade })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {gradeOptions.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>

            <Input
              type="number"
              label="GPA"
              step="0.01"
              min="0"
              max="4"
              value={formData.gpa}
              onChange={(e) => setFormData({ ...formData, gpa: parseFloat(e.target.value) })}
              required
            />

            <Input
              type="number"
              label="Attendance (%)"
              min="0"
              max="100"
              value={formData.attendance}
              onChange={(e) => setFormData({ ...formData, attendance: parseFloat(e.target.value) })}
              required
            />
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Add Academic Record
          </Button>
        </form>
      </Card>

      <Card>
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Academic Records</h2>

        {loadingRecords ? (
          <p className="text-center py-8 text-gray-600">Loading records...</p>
        ) : records.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Semester</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Course</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Credits</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Grade</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">GPA</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Attendance</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm text-gray-900">{record.semester}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{record.course_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{record.credits}</td>
                    <td className="px-4 py-3 text-sm font-semibold">{record.grade}</td>
                    <td className="px-4 py-3 text-sm text-gray-900">{record.gpa.toFixed(2)}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{record.attendance}%</td>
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
            <p className="text-gray-600">No academic records yet</p>
            <p className="text-sm text-gray-500 mt-1">Add your first record using the form above</p>
          </div>
        )}
      </Card>
    </div>
  );
};
