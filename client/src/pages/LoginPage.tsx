import { useMemo, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { accessToken, ready, login, register } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [communityRole, setCommunityRole] = useState<'need_help' | 'can_help' | 'both'>('both');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const heading = useMemo(() => (mode === 'login' ? 'Welcome back' : 'Create your workspace'), [mode]);

  if (ready && accessToken) {
    return <Navigate to={from} replace />;
  }

  if (!ready) {
    return <div className="grid min-h-[40vh] place-items-center text-sm text-slate-400">Preparing secure session…</div>;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, communityRole });
      }
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-semibold text-white">{heading}</h1>
        <p className="mt-2 text-sm text-slate-400">
          The Helplytics API requires authentication for requests. Use a test account or register a new one.
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-6 shadow-glow">
        <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-900/60 p-1">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={[
              'rounded-lg px-3 py-2 text-sm font-semibold transition',
              mode === 'login' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white',
            ].join(' ')}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={[
              'rounded-lg px-3 py-2 text-sm font-semibold transition',
              mode === 'register' ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-white',
            ].join(' ')}
          >
            Register
          </button>
        </div>

        <form className="space-y-4" onSubmit={(e) => void onSubmit(e)}>
          {mode === 'register' ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-200" htmlFor="name">
                Name
              </label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none ring-cyan-400/30 focus:ring-2"
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none ring-cyan-400/30 focus:ring-2"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-200" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none ring-cyan-400/30 focus:ring-2"
            />
            {mode === 'register' ? (
              <p className="text-xs text-slate-500">Minimum 8 characters to satisfy API validation.</p>
            ) : null}
          </div>

          {mode === 'register' ? (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-200" htmlFor="role">
                Community role
              </label>
              <select
                id="role"
                value={communityRole}
                onChange={(e) => setCommunityRole(e.target.value as typeof communityRole)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-white outline-none ring-cyan-400/30 focus:ring-2"
              >
                <option value="need_help">Need help</option>
                <option value="can_help">Can help</option>
                <option value="both">Both</option>
              </select>
            </div>
          ) : null}

          {error ? (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-50">{error}</div>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 py-2.5 text-sm font-semibold text-slate-950 shadow-glow hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
      </div>

      <p className="text-center text-xs text-slate-500">
        Need to browse first?{' '}
        <Link className="text-cyan-300 hover:text-cyan-200" to="/">
          Return home
        </Link>
      </p>
    </div>
  );
}
