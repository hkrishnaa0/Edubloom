import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { getInstitution, updateInstitution } from '@/lib/firestoreService';
import type { Institution } from '@/lib/types';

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
            <Input name="name" placeholder="Name" value={form.name} onChange={handleChange} />
            <Input name="address" placeholder="Address" value={form.address} onChange={handleChange} />
            <Input name="phone" placeholder="Phone" value={form.phone} onChange={handleChange} />
            <Input name="email" placeholder="Email" value={form.email} onChange={handleChange} />
            <Input name="theme" placeholder="Theme" value={form.theme} onChange={handleChange} />
            <Input name="language" placeholder="Language" value={form.language} onChange={handleChange} />
            <Button type="submit">Save</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Edit;
