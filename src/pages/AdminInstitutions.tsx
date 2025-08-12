import { useEffect, useState } from 'react';
import type { Institution } from '@/types';
import { approveInstitution, createInstitution, fetchInstitutions } from '@/services/firestore';

export default function AdminInstitutions() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  useEffect(() => {
    (async () => setInstitutions(await fetchInstitutions()))();
  }, []);

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Institutions</h2>
        <table>
          <thead><tr><th>Name</th><th>Status</th><th>Created</th><th></th></tr></thead>
          <tbody>
            {institutions.map(i => (
              <tr key={i.id}>
                <td>{i.name}</td>
                <td><span className="chip">{i.status}</span></td>
                <td>{new Date(i.createdAt).toLocaleDateString()}</td>
                <td style={{ textAlign: 'right' }}>
                  {i.status === 'pending' && (
                    <button className="btn" onClick={async () => {
                      const upd = await approveInstitution(i.id, true);
                      setInstitutions(prev => prev.map(x => x.id === upd.id ? upd : x));
                    }}>Approve</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Create Institution</h3>
        <div style={{ display: 'grid', gap: 8 }}>
          <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <input placeholder="Address" value={address} onChange={e => setAddress(e.target.value)} />
          <input placeholder="Contact Email" value={contactEmail} onChange={e => setContactEmail(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn" onClick={async () => {
              const inst = await createInstitution({ name, address, contactEmail });
              setInstitutions(prev => [inst, ...prev]);
              setName(''); setAddress(''); setContactEmail('');
            }}>Create</button>
          </div>
        </div>
      </div>
    </div>
  );
}

