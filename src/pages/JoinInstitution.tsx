import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import type { Institution } from '@/lib/types';
import { getInstitutions, requestJoinInstitution } from '@/lib/firestoreService';
import { useNavigate } from 'react-router-dom';

export const JoinInstitution: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institutionId, setInstitutionId] = useState('');
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    (async () => {
      const list = await getInstitutions();
      setInstitutions(list);
    })();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !institutionId) return;
    setPending(true);
    requestJoinInstitution(user.uid, institutionId)
      .then(() => {
        setSubmitted(true);
        navigate('/pending-approval');
      })
      .finally(() => setPending(false));
  };

  return (
    <div className="p-4 md:p-6">
      <div className="max-w-md mx-auto space-y-4">
        <h2 className="text-xl font-semibold">Join Institution</h2>
        {submitted ? (
          <p>Your request has been sent and is pending approval.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select value={institutionId} onValueChange={setInstitutionId}>
              <SelectTrigger>
                <SelectValue placeholder="Select institution" />
              </SelectTrigger>
              <SelectContent>
                {institutions.map(inst => (
                  <SelectItem key={inst.id} value={inst.id}>{inst.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" disabled={pending || !institutionId}>
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                'Request Join'
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};

export default JoinInstitution;

