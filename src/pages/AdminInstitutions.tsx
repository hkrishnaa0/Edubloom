import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { createInstitution } from '@/lib/firestoreService';

export const AdminInstitutions: React.FC = () => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [contact, setContact] = useState('');
  const [joinCode, setJoinCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const { joinCode } = await createInstitution(name, user.uid, address, contact);
      setJoinCode(joinCode);
      setName('');
      setAddress('');
      setContact('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Create Institution</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Institution name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Input
              placeholder="Contact info"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
            <Button type="submit" disabled={loading}>Create</Button>
          </form>
          {joinCode && (
            <p className="mt-4">Join Code: <span className="font-bold">{joinCode}</span></p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminInstitutions;
