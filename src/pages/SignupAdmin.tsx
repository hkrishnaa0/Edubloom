import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile, deleteUser } from 'firebase/auth';
import { formatAuthError } from '@/utils/firebaseErrorMessage';
import { auth } from '@/services/firebase';
import { createAdminProfile, ensureAdminSignupAllowed, isAdminCreated } from '@/services/firestore';
import { Link, useNavigate } from 'react-router-dom';

export default function SignupAdmin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [alreadyExists, setAlreadyExists] = useState<boolean | null>(null);
  const SECRET_REQUIRED = Boolean(import.meta.env.VITE_ADMIN_SIGNUP_SECRET);
  const [secret, setSecret] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      try {
        const exists = await isAdminCreated();
        setAlreadyExists(exists);
      } catch (e) {
        setAlreadyExists(null);
      }
    })();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      try {
        await ensureAdminSignupAllowed(SECRET_REQUIRED ? secret : undefined);
      } catch (lockErr: any) {
        // Roll back created auth user to prevent orphaned admin
        try { await deleteUser(cred.user); } catch {}
        throw lockErr;
      }
      if (name) await updateProfile(cred.user, { displayName: name });
      await createAdminProfile({ uid: cred.user.uid, email, displayName: name });
      navigate('/', { replace: true });
    } catch (e: any) {
      setErr(formatAuthError(e));
      setLoading(false);
    }
  }

  return (
    <div className="container" style={{ display: 'grid', placeItems: 'center', minHeight: '70vh' }}>
      <div className="card" style={{ width: '100%', maxWidth: 480 }}>
        <h2 style={{ marginTop: 0 }}>Create Admin Account</h2>
        <p className="subtitle">This signup is intended for the initial administrator only.</p>
        {alreadyExists === true && (
          <div style={{ color: 'var(--danger)', marginBottom: 8 }}>
            An admin already exists. Please <Link to="/" className="link">sign in</Link> instead.
          </div>
        )}
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 12 }}>
          <label style={{ display: 'grid', gap: 6 }}>
            <span className="subtitle">Full name</span>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Johnson"
            />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <span className="subtitle">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@edubloom.org"
            />
          </label>
          <label style={{ display: 'grid', gap: 6 }}>
            <span className="subtitle">Password</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </label>
          {SECRET_REQUIRED && (
            <label style={{ display: 'grid', gap: 6 }}>
              <span className="subtitle">Admin signup code</span>
              <input
                type="password"
                required
                autoComplete="off"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Enter provided code"
              />
            </label>
          )}
          {err && <div style={{ color: 'var(--danger)', fontSize: 14 }}>{err}</div>}
          <button className="btn" type="submit" disabled={loading || alreadyExists === true}>{loading ? 'Creating...' : 'Create Admin'}</button>
        </form>
        <div style={{ marginTop: 12 }}>
          <span className="subtitle">Already have an account? </span>
          <Link to="/" className="link">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
