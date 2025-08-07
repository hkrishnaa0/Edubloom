import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getInstitutions } from '@/lib/firestoreService';
import type { Institution } from '@/lib/types';

const List: React.FC = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);

  useEffect(() => {
    getInstitutions()
      .then(setInstitutions)
      .catch(console.error);
  }, []);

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
    </div>
  );
};

export default List;
