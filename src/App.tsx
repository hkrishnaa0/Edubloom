import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/DashboardLayout';
import { LoginForm } from '@/components/LoginForm';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Gallery } from '@/pages/Gallery';
import { Notices } from '@/pages/Notices';
import MyAttendance from '@/pages/MyAttendance';
import NotFound from './pages/NotFound';
import { routes } from '@/routes';
import { useAuth } from '@/contexts/AuthContext';
import { Dashboard as AdminDashboard } from '@/pages/admin/Dashboard';
import { Students as AdminStudents } from '@/pages/admin/Students';
import { Attendance as AdminAttendance } from '@/pages/admin/Attendance';
import { LessonPlans as AdminLessonPlans } from '@/pages/admin/LessonPlans';
import { Reports as AdminReports } from '@/pages/admin/Reports';
import { Calendar as AdminCalendar } from '@/pages/admin/Calendar';
import InstitutionsList from '@/pages/admin/Institutions/List';
import InstitutionsCreate from '@/pages/admin/Institutions/Create';
import InstitutionsEdit from '@/pages/admin/Institutions/Edit';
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
import { JoinInstitution } from '@/pages/JoinInstitution';
import { InstituteDashboard } from '@/pages/InstituteDashboard';
import { Calendar as SharedCalendar } from '@/pages/shared/Calendar';
import PendingApproval from '@/pages/PendingApproval';

const ProfilePlaceholder = () => (
  <div className="space-y-6">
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
  </div>
);

const SettingsPlaceholder = () => (
  <div className="space-y-6">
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
  </div>
);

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
      <Route path="/" element={<Navigate to={routes[user.role].dashboard} replace />} />

      <Route
        path="/admin/*"
        element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes.admin.dashboard} replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="lesson-plans" element={<AdminLessonPlans />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="calendar" element={<AdminCalendar />} />
        <Route path="institutions">
          <Route index element={<InstitutionsList />} />
          <Route path="new" element={<InstitutionsCreate />} />
          <Route path=":id/edit" element={<InstitutionsEdit />} />
        </Route>
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="profile" element={<ProfilePlaceholder />} />
        <Route path="settings" element={<SettingsPlaceholder />} />
      </Route>

      <Route
        path="/teacher/*"
        element={<ProtectedRoute roles={['teacher']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes.teacher.dashboard} replace />} />
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="students" element={<TeacherStudents />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="lesson-plans" element={<TeacherLessonPlans />} />
        <Route path="reports" element={<TeacherReports />} />
        <Route path="calendar" element={<TeacherCalendar />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="profile" element={<ProfilePlaceholder />} />
        <Route path="settings" element={<SettingsPlaceholder />} />
      </Route>

      <Route
        path={routes.teacher.joinInstitution}
        element={<ProtectedRoute roles={['teacher']}><JoinInstitution /></ProtectedRoute>}
      />

      <Route
        path="/student/*"
        element={<ProtectedRoute roles={['student']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes.student.dashboard} replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="calendar" element={<StudentCalendar />} />
        <Route path="my-attendance" element={<MyAttendance />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="profile" element={<ProfilePlaceholder />} />
        <Route path="settings" element={<SettingsPlaceholder />} />
      </Route>

      <Route
        path="/parent/*"
        element={<ProtectedRoute roles={['parent']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes.parent.dashboard} replace />} />
        <Route path="dashboard" element={<ParentDashboard />} />
        <Route path="calendar" element={<ParentCalendar />} />
        <Route path="my-attendance" element={<MyAttendance />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="profile" element={<ProfilePlaceholder />} />
        <Route path="settings" element={<SettingsPlaceholder />} />
      </Route>

      <Route
        path="/institute-admin/*"
        element={<ProtectedRoute roles={['institute-admin']}><DashboardLayout /></ProtectedRoute>}
      >
        <Route index element={<Navigate to={routes['institute-admin'].dashboard} replace />} />
        <Route path="dashboard" element={<InstituteDashboard />} />
        <Route path="students" element={<TeacherStudents />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="lesson-plans" element={<TeacherLessonPlans />} />
        <Route path="reports" element={<TeacherReports />} />
        <Route path="calendar" element={<SharedCalendar />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="notices" element={<Notices />} />
        <Route path="profile" element={<ProfilePlaceholder />} />
        <Route path="settings" element={<SettingsPlaceholder />} />
      </Route>

      <Route path="/pending-approval" element={<PendingApproval />} />

      <Route path="*" element={<NotFound />} />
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
