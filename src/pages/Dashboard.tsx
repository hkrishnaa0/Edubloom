import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { fetchNotices, fetchStudentsByInstitution } from '@/services/firestore';
import type { Notice, StudentBio } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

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
    <div className="container mx-auto p-4 grid gap-4 md:grid-cols-3">
      <Card className="md:col-span-3">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Overview and quick links tailored to your role.</p>
        </CardContent>
      </Card>

      {profile?.role === 'admin' && (
        <Card>
          <CardHeader>
            <CardTitle>Institutions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p>Manage approvals and monitor usage.</p>
            <Button asChild>
              <a href="/admin/institutions">Go to Institutions</a>
            </Button>
          </CardContent>
        </Card>
      )}

      {(profile?.role === 'institute' || profile?.role === 'teacher') && (
        <Card>
          <CardHeader>
            <CardTitle>Students</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-sm text-muted-foreground">{students.length} total</div>
            <Button asChild>
              <a href="/students">Manage Students</a>
            </Button>
          </CardContent>
        </Card>
      )}

      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Recent Notices</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {notices.map((n) => (
            <div key={n.id} className="border rounded p-3">
              <div className="font-semibold">{n.title}</div>
              <div className="text-xs text-muted-foreground">
                {new Date(n.createdAt).toLocaleString()}
              </div>
              <p className="mt-2 text-sm">{n.body}</p>
            </div>
          ))}
          {notices.length === 0 && (
            <div className="text-sm text-muted-foreground">No recent notices</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

