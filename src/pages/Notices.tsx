import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import type { Notice } from '@/types';
import { createNotice, fetchNotices } from '@/services/firestore';

export default function Notices() {
  const { profile } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const canWrite = profile?.role === 'institute' || profile?.role === 'teacher';

  useEffect(() => {
    async function load() {
      if (!profile?.institutionId) return;
      setNotices(await fetchNotices(profile.institutionId));
    }
    load();
  }, [profile?.institutionId]);

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Notices</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {notices.map(n => (
            <div key={n.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{n.title}</div>
                  <div className="subtitle" style={{ fontSize: 12 }}>{new Date(n.createdAt).toLocaleString()}</div>
                </div>
                <span className="chip">{n.authorRole}</span>
              </div>
              <p>{n.body}</p>
            </div>
          ))}
          {notices.length === 0 && <div className="subtitle">No notices yet</div>}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Publish</h3>
        {!canWrite && <div className="subtitle">Read-only access</div>}
        {canWrite && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
            <textarea placeholder="Body" rows={6} value={body} onChange={e => setBody(e.target.value)} />
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn" onClick={async () => {
                if (!profile?.institutionId) return;
                const created = await createNotice({ title, body });
                setNotices(prev => [created, ...prev]);
                setTitle(''); setBody('');
              }}>Publish</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

