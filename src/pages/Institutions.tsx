import React, { useCallback, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Institution {
  id: string;
  name: string;
  adminId: string;
}

export const Institutions: React.FC = () => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [institutions, setInstitutions] = useState<Institution[]>([]);

  const fetchInstitutions = useCallback(async () => {
    if (!user) return;
    const q = query(collection(db, 'institutions'), where('adminId', '==', user.id));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(docSnap => ({ id: docSnap.id, ...(docSnap.data() as Omit<Institution, 'id'>) }));
    setInstitutions(data);
  }, [user]);

  useEffect(() => {
    fetchInstitutions();
  }, [fetchInstitutions]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim()) return;
    await addDoc(collection(db, 'institutions'), {
      name: name.trim(),
      adminId: user.id,
    });
    setName('');
    fetchInstitutions();
  };

  const handleDelete = async (id: string) => {
    await deleteDoc(doc(db, 'institutions', id));
    setInstitutions(prev => prev.filter(i => i.id !== id));
  };

  const handleEdit = async (inst: Institution) => {
    const newName = prompt('Institution name', inst.name);
    if (newName && newName.trim()) {
      await updateDoc(doc(db, 'institutions', inst.id), { name: newName.trim() });
      setInstitutions(prev => prev.map(i => (i.id === inst.id ? { ...i, name: newName.trim() } : i)));
    }
  };

  if (!user || user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Institutions</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex space-x-2">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Institution name"
            />
            <Button type="submit">Add</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Your Institutions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {institutions.map((inst) => (
            <div key={inst.id} className="flex items-center justify-between border p-2 rounded">
              <span>{inst.name}</span>
              <div className="space-x-2">
                <Button size="sm" variant="outline" onClick={() => handleEdit(inst)}>Edit</Button>
                <Button size="sm" variant="destructive" onClick={() => handleDelete(inst.id)}>Delete</Button>
              </div>
            </div>
          ))}
          {institutions.length === 0 && <p className="text-sm text-muted-foreground">No institutions found.</p>}
        </CardContent>
      </Card>
    </div>
  );
};

export default Institutions;
