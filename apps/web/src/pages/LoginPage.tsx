import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../contexts/auth-context';
import { getErrorMessage } from '../services/apiClient';
import { loginUser } from '../services/authService';

export function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await loginUser({ email: email.trim(), password });
      setSession(res.token, res.user);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8 shadow-xl">
      <h1 className="text-2xl font-extrabold tracking-tight text-white">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-400">Sign in to discover and book upcoming events.</p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {error && <Alert variant="error">{error}</Alert>}

        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-slate-200">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#C7F464] focus:outline-none focus:ring-1 focus:ring-[#C7F464]"
            placeholder="you@example.com"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-slate-200">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#C7F464] focus:outline-none focus:ring-1 focus:ring-[#C7F464]"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#C7F464] px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-[#d6f887] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C7F464]"
        >
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-400">
        New to EventPulse?{' '}
        <Link to="/register" className="font-semibold text-[#C7F464] hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
