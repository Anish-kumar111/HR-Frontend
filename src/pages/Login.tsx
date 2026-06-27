import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { Button } from '../components/ui';

const DEMO_ACCOUNTS = [
  { email: 'admin@hr.app', label: 'Administrator (CHRO)' },
  { email: 'hrbp@hr.app', label: 'HR Business Partner' },
  { email: 'recruiter@hr.app', label: 'Talent Acquisition' },
  { email: 'employee@hr.app', label: 'Employee (read-only)' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@hr.app');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/app/dashboard');
    } catch {
      setError('Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Brand panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 to-indigo-700 p-12 text-white lg:flex">
        <div className="absolute -right-20 top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/20 font-bold">H</div>
          <span className="text-lg font-bold">Hauora HR</span>
        </Link>
        <div>
          <h2 className="text-3xl font-bold leading-snug">
            Automate the busywork.<br />Focus on your people.
          </h2>
          <p className="mt-4 max-w-md text-brand-100">
            AI-powered recruitment, performance and analytics — all in one place.
          </p>
        </div>
        <div className="text-sm text-brand-200">© 2026 Hauora HR</div>
      </div>

      {/* Form panel */}
      <div className="flex w-full items-center justify-center px-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 font-bold text-white">H</div>
              <span className="text-lg font-bold">Hauora HR</span>
            </Link>
          </div>
          <h1 className="text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to your HR workspace.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {error && <div className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</div>}
            <Button type="submit" loading={loading} className="w-full">
              Sign in
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 text-xs font-semibold uppercase text-slate-400">Try a demo account</div>
            <div className="space-y-1">
              {DEMO_ACCOUNTS.map((a) => (
                <button
                  key={a.email}
                  onClick={() => {
                    setEmail(a.email);
                    setPassword('password123');
                  }}
                  className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-sm hover:bg-white"
                >
                  <span className="text-slate-600">{a.label}</span>
                  <span className="font-mono text-xs text-slate-400">{a.email}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 text-xs text-slate-400">Password for all: password123</div>
          </div>
        </div>
      </div>
    </div>
  );
}
