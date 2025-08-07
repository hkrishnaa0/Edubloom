import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { createInstitution, listenInstitutions, deleteInstitution, Institution } from '@/lib/institutions';

export const Institutions = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [name, setName] = useState('');

  useEffect(() => {
    const unsubscribe = listenInstitutions(setInstitutions);
    return unsubscribe;
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    await createInstitution(name);
    setName('');
  };

  return (
    <div className="space-y-6">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Create Institution</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <Button type="submit">Create</Button>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <h2 className="text-xl font-semibold">Institutions</h2>
        <ul className="space-y-2">
          {institutions.map((inst) => (
            <li key={inst.id} className="flex items-center justify-between border p-2 rounded-md">
              <span>{inst.name}</span>
              <Button variant="destructive" size="sm" onClick={() => deleteInstitution(inst.id)}>Delete</Button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Institutions;
