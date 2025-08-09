import React, { useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/AuthContext';
import { getInstitution, updateInstitution } from '@/lib/firestoreService';

const InstituteSettings: React.FC = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: '', address: '', phone: '', email: '' });
  const [joinCode, setJoinCode] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      if (!user?.institutionId) return;
      const inst = await getInstitution(user.institutionId);
      if (inst) {
        setForm({
          name: (inst as any).name || '',
          address: (inst as any).address || '',
          phone: (inst as any).contactInfo?.phone || '',
          email: (inst as any).contactInfo?.email || '',
        });
        setJoinCode((inst as any).joinCode || '');
      }
    })();
  }, [user?.institutionId]);

  const save = async () => {
    if (!user?.institutionId) return;
    setLoading(true);
    try {
      await updateInstitution(user.institutionId, {
        name: form.name,
        address: form.address,
        // save contactInfo as nested object if supported by schema
        ...(form.phone || form.email ? { contactInfo: { phone: form.phone, email: form.email } as any } : {}),
      } as any);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle>Institution Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>
          {joinCode && (
            <div className="pt-2">
              <div className="text-sm text-muted-foreground">Teacher Join Code</div>
              <div className="text-lg font-mono">{joinCode}</div>
            </div>
          )}
          <div className="pt-2">
            <Button onClick={save} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default InstituteSettings;

