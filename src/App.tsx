import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './components/common/Toast';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { StudentDashboard } from './components/dashboard/StudentDashboard';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { AcademicRecordForm } from './components/forms/AcademicRecordForm';
import { WellnessRecordForm } from './components/forms/WellnessRecordForm';
import { AnalyticsPage } from './components/analytics/AnalyticsPage';
import { FullPageLoader } from './components/common/Loader';
import { Button } from './components/common/Button';
import { LogOut, User } from 'lucide-react';

type Page = 'dashboard' | 'academic' | 'wellness' | 'analytics';

function AppContent() {
  const { user, loading, logout, isAdmin } = useAuth();
  const [showLogin, setShowLogin] = useState(true);
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  if (loading) {
    return <FullPageLoader />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        {showLogin ? (
          <LoginForm onToggleForm={() => setShowLogin(false)} />
        ) : (
          <RegisterForm onToggleForm={() => setShowLogin(true)} />
        )}
      </div>
    );
  }

  const handleLogout = async () => {
    if (confirm('Are you sure you want to logout?')) {
      await logout();
      setCurrentPage('dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Academic Well-Being Engine
            </h1>
            <p className="text-sm text-gray-600">
              {isAdmin ? 'Admin Portal' : 'Student Portal'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
              <User className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-700">{user.full_name}</span>
            </div>
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main>
        {isAdmin ? (
          <AdminDashboard />
        ) : (
          <>
            {currentPage === 'dashboard' && (
              <StudentDashboard onNavigate={setCurrentPage} />
            )}
            {currentPage === 'academic' && (
              <AcademicRecordForm onBack={() => setCurrentPage('dashboard')} />
            )}
            {currentPage === 'wellness' && (
              <WellnessRecordForm onBack={() => setCurrentPage('dashboard')} />
            )}
            {currentPage === 'analytics' && (
              <AnalyticsPage onBack={() => setCurrentPage('dashboard')} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
