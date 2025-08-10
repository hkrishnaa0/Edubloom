import { useEffect, useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile, deleteUser } from 'firebase/auth';
import { formatAuthError } from '@/utils/firebaseErrorMessage';
import { auth } from '@/services/firebase';
import { createAdminProfile, ensureAdminSignupAllowed, isAdminCreated } from '@/services/firestore';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <h2 className="text-2xl font-semibold">Create Admin Account</h2>
        <p className="text-sm text-muted-foreground">This signup is intended for the initial administrator only.</p>
        {alreadyExists === true && (
          <div className="text-sm text-destructive mb-2">
            An admin already exists. Please <Link to="/" className="underline">sign in</Link> instead.
          </div>
        )}
        <form onSubmit={onSubmit} className="space-y-3">
          <label className="grid gap-1">
            <span className="text-sm">Full name</span>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Johnson"
              className="border rounded px-2 py-1"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@edubloom.org"
              className="border rounded px-2 py-1"
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm">Password</span>
            <input
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="border rounded px-2 py-1"
            />
          </label>
          {SECRET_REQUIRED && (
            <label className="grid gap-1">
              <span className="text-sm">Admin signup code</span>
              <input
                type="password"
                required
                autoComplete="off"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Enter provided code"
                className="border rounded px-2 py-1"
              />
            </label>
          )}
          {err && <div className="text-sm text-destructive">{err}</div>}
          <Button type="submit" disabled={loading || alreadyExists === true} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Admin'}
          </Button>
        </form>
        <div className="text-sm">
          <span>Already have an account? </span>
          <Link to="/" className="underline">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
