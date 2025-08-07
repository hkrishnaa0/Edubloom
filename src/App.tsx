import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/DashboardLayout';
import { LoginForm } from '@/components/LoginForm';
import { RoleGuard } from '@/components/RoleGuard';
import { Dashboard } from '@/pages/Dashboard';
import { Students } from '@/pages/Students';
import { Attendance } from '@/pages/Attendance';
import MyAttendance from '@/pages/MyAttendance';
import { LessonPlans } from '@/pages/LessonPlans';
import { Gallery } from '@/pages/Gallery';
import { Notices } from '@/pages/Notices';
import { Calendar } from '@/pages/Calendar';
import { Reports } from '@/pages/Reports';
import { AdminInstitutions } from '@/pages/AdminInstitutions';
import { JoinInstitution } from '@/pages/JoinInstitution';
import NotFound from './pages/NotFound';
import { useAuth } from '@/contexts/AuthContext';
import { Settings } from '@/pages/Settings';
import { Dashboard as AdminDashboard } from '@/pages/admin/Dashboard';
import { Students as AdminStudents } from '@/pages/admin/Students';
import { Attendance as AdminAttendance } from '@/pages/admin/Attendance';
import { LessonPlans as AdminLessonPlans } from '@/pages/admin/LessonPlans';
import { Reports as AdminReports } from '@/pages/admin/Reports';
import { Calendar as AdminCalendar } from '@/pages/admin/Calendar';
import { Dashboard as TeacherDashboard } from '@/pages/teacher/Dashboard';
import { Students as TeacherStudents } from '@/pages/teacher/Students';
import { Attendance as TeacherAttendance } from '@/pages/teacher/Attendance';
import { LessonPlans as TeacherLessonPlans } from '@/pages/teacher/LessonPlans';
import { Reports as TeacherReports } from '@/pages/teacher/Reports';
import { Calendar as TeacherCalendar } from '@/pages/teacher/Calendar';
import { Dashboard as StudentDashboard } from '@/pages/student/Dashboard';
import { Calendar as StudentCalendar } from '@/pages/student/Calendar';
import { Dashboard as ParentDashboard } from '@/pages/parent/Dashboard';
import { Calendar as ParentCalendar } from '@/pages/parent/Calendar';

const AppRoutes = () => {
  const { user } = useAuth();

  if (!user) {
    return <LoginForm />;
  }

  if (user.role === 'teacher' && !user.institutionId) {
    return <JoinInstitution />;
  }

  return (
    <Routes>
      <Route path="/" element={<DashboardLayout />}> 
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<RoleGuard allowedRoles={['admin','teacher']}><Students /></RoleGuard>} />
        <Route path="attendance" element={<RoleGuard allowedRoles={['admin','teacher']}><Attendance /></RoleGuard>} />
        <Route path="my-attendance" element={<RoleGuard allowedRoles={['student','parent']}><MyAttendance /></RoleGuard>} />
        <Route path="lesson-plans" element={<RoleGuard allowedRoles={['admin','teacher']}><LessonPlans /></RoleGuard>} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="reports" element={<RoleGuard allowedRoles={['admin']}><Reports /></RoleGuard>} />
        <Route path="admin/institutions" element={<RoleGuard allowedRoles={['admin']}><AdminInstitutions /></RoleGuard>} />
        <Route path="join-institution" element={<RoleGuard allowedRoles={['teacher']}><JoinInstitution /></RoleGuard>} />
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
