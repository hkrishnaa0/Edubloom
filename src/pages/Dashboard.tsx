import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { fetchNotices, fetchStudentsByInstitution } from '@/services/firestore';
import type { Notice, StudentBio } from '@/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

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
      <Card style={{ gridColumn: 'span 3' }}>
        <CardHeader className="p-4">
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>Overview and quick links tailored to your role.</CardDescription>
        </CardHeader>
      </Card>

      {profile?.role === 'admin' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Institutions</CardTitle>
            <CardDescription>Manage approvals and monitor usage.</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <a className="btn" href="/admin/institutions">Go to Institutions</a>
          </CardContent>
        </Card>
      )}

      {(profile?.role === 'institute' || profile?.role === 'teacher') && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Students</CardTitle>
            <CardDescription>{students.length} total</CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <a className="btn" href="/students">Manage Students</a>
          </CardContent>
        </Card>
      )}

      <Card style={{ gridColumn: 'span 2' }}>
        <CardHeader>
          <CardTitle className="text-base">Recent Notices</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            {notices.map((n) => (
              <Card key={n.id}>
                <CardHeader className="p-3">
                  <CardTitle className="text-sm">{n.title}</CardTitle>
                  <CardDescription className="text-xs">
                    {new Date(n.createdAt).toLocaleString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-3 pt-0">
                  <p className="mt-1 text-sm">{n.body}</p>
                </CardContent>
              </Card>
            ))}
            {notices.length === 0 && <div className="subtitle">No recent notices</div>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

