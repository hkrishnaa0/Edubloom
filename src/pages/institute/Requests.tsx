import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/contexts/AuthContext';
import { getJoinRequestsForInstitution, approveJoinRequest, denyJoinRequest } from '@/lib/firestoreService';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

interface RequestItem {
  id: string;
  teacherId: string;
  teacherName?: string;
  teacherEmail?: string;
  createdAt?: string;
}

const Requests: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [loadingIds, setLoadingIds] = useState<string[]>([]);

  const load = async () => {
    if (!user?.institutionId) return;
    const list = await getJoinRequestsForInstitution(user.institutionId);
    // hydrate teacher name/email
    const withUsers = await Promise.all(list.map(async (r) => {
      const u = await getDoc(doc(db, 'users', r.teacherId));
      const ud = u.data() as any;
      return {
        id: r.id,
        teacherId: r.teacherId,
        teacherName: ud?.name,
        teacherEmail: ud?.email,
        createdAt: r.createdAt,
      } as RequestItem;
    }));
    setRequests(withUsers);
  };

  useEffect(() => { load(); }, [user?.institutionId]);

  const handle = async (id: string, teacherId: string, action: 'approve' | 'deny') => {
    if (!user?.institutionId) return;
    setLoadingIds((prev) => [...prev, id]);
    try {
      if (action === 'approve') {
        await approveJoinRequest(teacherId, user.institutionId);
      } else {
        await denyJoinRequest(teacherId, user.institutionId);
      }
      await load();
    } finally {
      setLoadingIds((prev) => prev.filter((x) => x !== id));
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Pending Teacher Join Requests</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {requests.length === 0 ? (
            <p>No pending requests.</p>
          ) : (
            requests.map((r) => (
              <div key={r.id} className="border rounded-md p-3 space-y-2">
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">{r.teacherName || r.teacherId}</div>
                    <div className="text-sm text-muted-foreground">{r.teacherEmail}</div>
                  </div>
                </div>
                <Separator />
                <div className="flex gap-2 items-center">
                  <Button disabled={loadingIds.includes(r.id)} onClick={() => handle(r.id, r.teacherId, 'approve')}>Approve</Button>
                  <Button variant="destructive" disabled={loadingIds.includes(r.id)} onClick={() => handle(r.id, r.teacherId, 'deny')}>Deny</Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Requests;

