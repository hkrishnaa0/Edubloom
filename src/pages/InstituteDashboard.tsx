import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import type { Institution } from '@/lib/types';
import { getInstitution, updateInstitution, getJoinRequestsForInstitution, approveJoinRequest, denyJoinRequest } from '@/lib/firestoreService';

interface JoinRequest {
  teacherId: string;
  institutionId: string;
}

export const InstituteDashboard: React.FC = () => {
  const { user } = useAuth();
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [requests, setRequests] = useState<JoinRequest[]>([]);

  useEffect(() => {
    if (user?.institutionId) {
      (async () => {
        const inst = await getInstitution(user.institutionId!);
        if (inst) {
          setInstitution(inst);
          setName(inst.name);
          setAddress(inst.address || '');
          const reqs = await getJoinRequestsForInstitution(inst.id);
          setRequests(reqs);
        }
      })();
    }
  }, [user]);

  const handleSave = () => {
    if (!institution) return;
    updateInstitution(institution.id, { name, address });
    setInstitution({ ...institution, name, address });
  };

  const handleApprove = async (teacherId: string) => {
    if (!institution) return;
    await approveJoinRequest(teacherId, institution.id);
    const refreshed = await getJoinRequestsForInstitution(institution.id);
    setRequests(refreshed);
  };

  const handleDeny = async (teacherId: string) => {
    if (!institution) return;
    await denyJoinRequest(teacherId, institution.id);
    const refreshed = await getJoinRequestsForInstitution(institution.id);
    setRequests(refreshed);
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Institution Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input value={name} onChange={e => setName(e.target.value)} placeholder="Name" />
          <Input value={address} onChange={e => setAddress(e.target.value)} placeholder="Address" />
          <Button onClick={handleSave}>Save</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pending Teacher Requests</CardTitle>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <p>No pending requests.</p>
          ) : (
            <ul className="space-y-2">
              {requests.map(r => (
                <li key={r.teacherId} className="flex items-center justify-between">
                  <span>{r.teacherId}</span>
                  <div className="space-x-2">
                    <Button size="sm" onClick={() => handleApprove(r.teacherId)}>Approve</Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDeny(r.teacherId)}>Deny</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default InstituteDashboard;

