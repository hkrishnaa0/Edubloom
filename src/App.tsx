import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { DashboardLayout } from '@/components/DashboardLayout';
import { LoginForm } from '@/components/LoginForm';
import { Gallery } from '@/pages/Gallery';
import { Notices } from '@/pages/Notices';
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

  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${user.role}/dashboard`} replace />} />

      <Route path="/admin" element={user.role === 'admin' ? <DashboardLayout /> : <Navigate to={`/${user.role}/dashboard`} replace /> }>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="students" element={<AdminStudents />} />
        <Route path="attendance" element={<AdminAttendance />} />
        <Route path="lesson-plans" element={<AdminLessonPlans />} />
        <Route path="calendar" element={<AdminCalendar />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      <Route path="/teacher" element={user.role === 'teacher' ? <DashboardLayout /> : <Navigate to={`/${user.role}/dashboard`} replace /> }>
        <Route path="dashboard" element={<TeacherDashboard />} />
        <Route path="students" element={<TeacherStudents />} />
        <Route path="attendance" element={<TeacherAttendance />} />
        <Route path="lesson-plans" element={<TeacherLessonPlans />} />
        <Route path="calendar" element={<TeacherCalendar />} />
        <Route path="reports" element={<TeacherReports />} />
      </Route>

      <Route path="/student" element={user.role === 'student' ? <DashboardLayout /> : <Navigate to={`/${user.role}/dashboard`} replace /> }>
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="calendar" element={<StudentCalendar />} />
      </Route>

      <Route path="/parent" element={user.role === 'parent' ? <DashboardLayout /> : <Navigate to={`/${user.role}/dashboard`} replace /> }>
        <Route path="dashboard" element={<ParentDashboard />} />
        <Route path="calendar" element={<ParentCalendar />} />
      </Route>

      <Route path="/gallery" element={<Gallery />} />
      <Route path="/notices" element={<Notices />} />
      <Route path="/settings" element={<Settings />} />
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
