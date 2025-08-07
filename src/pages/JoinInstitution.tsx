import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { joinInstitutionAsTeacher } from '@/lib/firestoreService';
import { useNavigate } from 'react-router-dom';
import { routes } from '@/routes';

export const JoinInstitution: React.FC = () => {
  const { user, reloadUser } = useAuth();
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      await joinInstitutionAsTeacher(user.uid, code);
      await reloadUser();
      navigate(routes.teacher.dashboard);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Join Institution</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Enter join code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            {error && <p className="text-destructive text-sm">{error}</p>}
            <Button type="submit" disabled={loading}>Join</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default JoinInstitution;
