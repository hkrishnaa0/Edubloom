import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { mediaApi } from '@/services/media';
import type { MediaItemMeta } from '@/types';

export default function Gallery() {
  const { profile, user } = useAuth();
  const [items, setItems] = useState<MediaItemMeta[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const canUpload = profile?.role === 'admin' || profile?.role === 'institute' || profile?.role === 'teacher';

  useEffect(() => {
    async function load() {
      const list = await mediaApi.list();
      setItems(list);
    }
    load();
  }, []);

  return (
    <div className="grid cols-2">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Gallery</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
          {items.map((m) => (
            <button
              key={m.id}
              className="card"
              style={{ padding: 8, textAlign: 'left', cursor: 'pointer' }}
              onClick={async () => {
                const blob = await mediaApi.download(m.id);
                const url = URL.createObjectURL(blob);
                window.open(url, '_blank');
              }}
            >
              <div className="subtitle" style={{ fontSize: 12 }}>{m.filename}</div>
              <div style={{ fontSize: 12 }}>{(m.size / 1024).toFixed(1)} KB</div>
            </button>
          ))}
          {items.length === 0 && <div className="subtitle">No media yet</div>}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Upload</h3>
        {!canUpload && <div className="subtitle">Read-only access</div>}
        {canUpload && (
          <div style={{ display: 'grid', gap: 8 }}>
            <input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <button className="btn" disabled={!file} onClick={async () => {
              if (!file || !user) return;
              const meta = await mediaApi.upload(file, profile?.institutionId);
              setItems(prev => [meta, ...prev]);
              setFile(null);
            }}>Upload</button>
          </div>
        )}
      </div>
    </div>
  );
}
