import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getInstitution, updateInstitution } from '@/lib/firestoreService';
import type { Institution } from '@/lib/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const Edit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    theme: 'light',
    language: 'en',
  });
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!id) return;
    getInstitution(id)
      .then((inst) => {
        if (inst) {
          setForm({
            name: inst.name,
            address: inst.address || '',
            phone: inst.contactInfo?.phone || '',
            email: inst.contactInfo?.email || '',
            theme: inst.settings?.theme || 'light',
            language: inst.settings?.language || 'en',
          });
        }
      })
      .catch(console.error);
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDirty(true);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    await updateInstitution(id, {
      name: form.name,
      address: form.address,
      contactInfo: { phone: form.phone, email: form.email },
      settings: { theme: form.theme, language: form.language },
    });
    navigate('../');
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Edit Institution</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input name="name" placeholder="Name *" value={form.name} onChange={handleChange} required />
            <Input name="address" placeholder="Address" value={form.address} onChange={handleChange} />
            <Input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} autoComplete="tel" />
            <Input name="email" placeholder="Email" value={form.email} onChange={handleChange} type="email" autoComplete="email" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm block mb-1">Theme</label>
                <Select value={form.theme} onValueChange={(v) => { setDirty(true); setForm((f) => ({ ...f, theme: v })); }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm block mb-1">Language</label>
                <Select value={form.language} onValueChange={(v) => { setDirty(true); setForm((f) => ({ ...f, language: v })); }}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="ta">தமிழ்</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" disabled={!form.name}>Save</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Edit;
