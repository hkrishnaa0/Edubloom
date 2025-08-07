import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/DashboardLayout';
import { LoginForm } from '@/components/LoginForm';
import SplashScreen from '@/components/SplashScreen';
import { Dashboard } from '@/pages/Dashboard';
import { Students } from '@/pages/Students';
import { Attendance } from '@/pages/Attendance';
import { LessonPlans } from '@/pages/LessonPlans';
import { Gallery } from '@/pages/Gallery';
import { Notices } from '@/pages/Notices';
import { Calendar } from '@/pages/Calendar';
import { Reports } from '@/pages/Reports';
import { Institutions } from '@/pages/Institutions';
import NotFound from './pages/NotFound';
import { useAuth } from '@/contexts/AuthContext';

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <SplashScreen />;
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<Students />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="lesson-plans" element={<LessonPlans />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="reports" element={<Reports />} />
        <Route path="institutions" element={<Institutions />} />
        <Route path="profile" element={<div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Profile</h1>
              <p className="text-muted-foreground">Manage your profile settings</p>
            </div>
          </div>
          <div className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">Profile Coming Soon</h3>
            <p className="text-muted-foreground">This feature is under development</p>
          </div>
        </div>} />
        <Route path="settings" element={<div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Settings</h1>
              <p className="text-muted-foreground">Configure your preferences</p>
            </div>
          </div>
          <div className="text-center py-12">
            <h3 className="text-lg font-medium mb-2">Settings Coming Soon</h3>
            <p className="text-muted-foreground">This feature is under development</p>
          </div>
        </div>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
