import { Navigate, useLocation, Link } from 'react-router-dom';
import type { Role } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { auth } from '@/services/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { isAdminCreated } from '@/services/firestore';

export function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [adminExists, setAdminExists] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const exists = await isAdminCreated();
        setAdminExists(exists);
      } catch {
        setAdminExists(null);
      }
    })();
  }, []);

  if (loading) return <div className="container">Loading...</div>;
  if (!user) return (
    <div className="container" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
      <div className="card" style={{ maxWidth: 420, width: '100%' }}>
        <h2 style={{ marginTop: 0 }}>Sign in</h2>
        <p className="subtitle">Use your organization email to continue.</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setErr(null);
            try {
              await signInWithEmailAndPassword(auth, email, password);
            } catch (e: any) {
              setErr(e?.message ?? 'Failed to sign in');
            }
          }}
          style={{ display: 'grid', gap: 12 }}
        >
          <label style={{ display: 'grid', gap: 6 }}>
            <span className="subtitle">Email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@edubloom.org" />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <span className="subtitle">Password</span>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </label>
          {err && <div style={{ color: 'var(--danger)', fontSize: 14 }}>{err}</div>}
          <button className="btn" type="submit">Sign in</button>
        </form>
        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {adminExists === false && (
            <>
              <Link to="/signup-admin" className="btn secondary">Create admin account</Link>
              <span className="subtitle">or</span>
            </>
          )}
          <Link to="/signup-admin" className="link">Sign up as admin</Link>
        </div>
      </div>
    </div>
  );
  return children;
}

export function RequireRole({ roles, children }: { roles: Role[]; children: JSX.Element }) {
  const { profile, loading } = useAuth();
  if (loading) return <div className="container">Loading...</div>;
  if (!profile || !roles.includes(profile.role)) return <div className="container">Access denied</div>;
  return children;
}

export default function () { return null; }
