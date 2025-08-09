import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import Students from '@/pages/Students';
import Notices from '@/pages/Notices';
import Gallery from '@/pages/Gallery';
import AdminInstitutions from '@/pages/AdminInstitutions';
import SignupAdmin from '@/pages/SignupAdmin';
import { RequireAuth, RequireRole } from '@/components/RoleGuard';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/signup-admin" element={<SignupAdmin />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/students"
          element={
            <RequireAuth>
              <RequireRole roles={["institute", "teacher", "parent"]}>
                <Students />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/notices"
          element={
            <RequireAuth>
              <RequireRole roles={["institute", "teacher", "parent"]}>
                <Notices />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/gallery"
          element={
            <RequireAuth>
              <RequireRole roles={["admin", "institute", "teacher", "parent"]}>
                <Gallery />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route
          path="/admin/institutions"
          element={
            <RequireAuth>
              <RequireRole roles={["admin"]}>
                <AdminInstitutions />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
