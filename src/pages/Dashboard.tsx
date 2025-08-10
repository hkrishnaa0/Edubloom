import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { fetchNotices, fetchStudentsByInstitution } from '@/services/firestore';
import type { Notice, StudentBio } from '@/types';

export default function Dashboard() {
  const { profile } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [students, setStudents] = useState<StudentBio[]>([]);

  useEffect(() => {
    async function load() {
      if (!profile) return;
      if (profile.role !== 'parent') {
        if (profile.institutionId) {
          setStudents(await fetchStudentsByInstitution(profile.institutionId));
        }
      }
      if (profile.institutionId) {
        setNotices(await fetchNotices(profile.institutionId, 5));
      }
    }
    load();
  }, [profile]);

  const title = useMemo(() => {
    switch (profile?.role) {
      case 'admin': return 'Admin Dashboard';
      case 'institute': return 'Institute Dashboard';
      case 'teacher': return 'Teacher Dashboard';
      case 'parent': return 'Parent Dashboard';
      default: return 'Welcome';
    }
  }, [profile?.role]);

  return (
    <div className="grid cols-3">
      <div className="card" style={{ gridColumn: 'span 3' }}>
        <h1 style={{ margin: 0 }}>{title}</h1>
        <p className="subtitle">Overview and quick links tailored to your role.</p>
      </div>

      {(profile?.role === 'admin') && (
        <div className="card">
          <h3>Institutions</h3>
          <p>Manage approvals and monitor usage.</p>
          <a className="btn" href="/admin/institutions">Go to Institutions</a>
        </div>
      )}

      {(profile?.role === 'institute' || profile?.role === 'teacher') && (
        <div className="card">
          <h3>Students</h3>
          <div className="subtitle">{students.length} total</div>
          <a className="btn" href="/students">Manage Students</a>
        </div>
      )}

      <div className="card" style={{ gridColumn: 'span 2' }}>
        <h3>Recent Notices</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notices.map((n) => (
            <div key={n.id} className="card" style={{ padding: 12 }}>
              <div style={{ fontWeight: 600 }}>{n.title}</div>
              <div className="subtitle" style={{ fontSize: 13 }}>{new Date(n.createdAt).toLocaleString()}</div>
              <p style={{ marginTop: 8 }}>{n.body}</p>
            </div>
          ))}
          {notices.length === 0 && <div className="subtitle">No recent notices</div>}
        </div>
      </div>
    </div>
  );
}

