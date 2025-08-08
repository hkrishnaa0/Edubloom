import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { getInstitutions, getPendingInstituteUsers, approveInstituteUser, rejectInstituteUser } from '@/lib/firestoreService';
import type { Institution } from '@/lib/types';

const List: React.FC = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [pending, setPending] = useState<Array<{ id: string; name: string; email: string; createdAt?: string }>>([]);
  const [orgNames, setOrgNames] = useState<Record<string, string>>({});

  useEffect(() => {
    (async () => {
      try {
        const list = await getInstitutions();
        setInstitutions(list);
        const p = await getPendingInstituteUsers();
        setPending(p);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const refreshPending = async () => {
    const p = await getPendingInstituteUsers();
    setPending(p);
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Institutions</h1>
        <Button asChild>
          <Link to="new">Create</Link>
        </Button>
      </div>
      {institutions.map((inst) => (
        <Card key={inst.id}>
          <CardHeader>
            <CardTitle>{inst.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {inst.address && <p>{inst.address}</p>}
            {inst.contactInfo?.phone && <p>{inst.contactInfo.phone}</p>}
            <Button variant="outline" asChild>
              <Link to={`${inst.id}/edit`}>Edit</Link>
            </Button>
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle>Pending Institute Approvals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {pending.length === 0 ? (
            <p>No pending institute users.</p>
          ) : (
            pending.map((u) => (
              <div key={u.id} className="border rounded-md p-3 space-y-2">
                <div className="flex justify-between">
                  <div>
                    <div className="font-medium">{u.name}</div>
                    <div className="text-sm text-muted-foreground">{u.email}</div>
                  </div>
                </div>
                <Separator />
                <div className="flex gap-2 items-center">
                  <Input
                    placeholder="Institution name"
                    value={orgNames[u.id] || ''}
                    onChange={(e) => setOrgNames((prev) => ({ ...prev, [u.id]: e.target.value }))}
                  />
                  <Button
                    onClick={async () => {
                      if (!orgNames[u.id]) return;
                      await approveInstituteUser(u.id, orgNames[u.id]);
                      await refreshPending();
                    }}
                  >
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={async () => {
                      await rejectInstituteUser(u.id);
                      await refreshPending();
                    }}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default List;
