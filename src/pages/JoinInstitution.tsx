import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

const JoinInstitution: React.FC = () => {
  const { user } = useAuth();
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const q = query(collection(db, 'institutions'), where('joinCode', '==', joinCode));
      const snap = await getDocs(q);
      if (snap.empty) {
        toast({ title: 'Invalid code', description: 'No institution found for this code', variant: 'destructive' });
        return;
      }
      const institutionId = snap.docs[0].id;
      await updateDoc(doc(db, 'users', user.id), { institutionId });
      toast({ title: 'Joined', description: 'Institution joined successfully' });
    } catch (err) {
      toast({ title: 'Error', description: 'Failed to join institution', variant: 'destructive' });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-full p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Join Institution</CardTitle>
          <CardDescription>Enter the join code provided by your institution</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input value={joinCode} onChange={e => setJoinCode(e.target.value)} placeholder="Join code" />
          <Button onClick={handleJoin} disabled={loading || !joinCode} className="w-full">
            {loading ? 'Joining...' : 'Join'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default JoinInstitution;
