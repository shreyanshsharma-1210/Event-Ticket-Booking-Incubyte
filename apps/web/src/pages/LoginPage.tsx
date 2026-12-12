import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/auth-context';
import { loginUser } from '../services/authService';
import { ApiClientError } from '../services/apiClient';
import { isValidEmail } from '../utils/validation';
import { EventPulseLogo } from '../components/brand/EventPulseLogo';
import { Alert } from '../components/ui/Alert';

export function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } } | null)?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await loginUser({ email: email.trim(), password });
      setSession(data.token, data.user);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
      <div className="lg:col-span-6 space-y-6">
        <EventPulseLogo variant="monogram" size="lg" />
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--ep-accent-gold)]">
          Private Member Access
        </p>
        <h1 className="font-display text-4xl font-semibold leading-tight text-[var(--ep-text-primary)] sm:text-5xl">
          Step into India&apos;s most curated live experiences.
        </h1>
        <p className="max-w-lg text-base leading-relaxed text-[var(--ep-text-secondary)]">
          Discover flagship concerts, intimate cultural soirées, and premier technology summits with
          guaranteed seat reservation.
        </p>
        <div className="hidden lg:flex items-center gap-6 border-t border-[var(--ep-border-subtle)] pt-6 text-xs uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
          <span>Atomic Seat Locking</span>
          <span>•</span>
          <span>Instant Confirmation</span>
          <span>•</span>
          <span>Price-Locked Receipts</span>
        </div>
      </div>

      <div className="lg:col-span-6">
        <div className="border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 sm:p-10 shadow-[var(--ep-shadow-elevated)]">
          <div className="space-y-1.5 border-b border-[var(--ep-border-subtle)] pb-5">
            <h2 className="font-display text-3xl font-semibold text-[var(--ep-text-primary)]">
              Sign in
            </h2>
            <p className="text-sm text-[var(--ep-text-secondary)]">
              Access your tickets, bookings, and curated calendar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {error && <Alert variant="error">{error}</Alert>}

            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-sm border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ep-text-primary)] placeholder:text-[var(--ep-text-muted)] focus:border-[var(--ep-accent-gold)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-sm border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ep-text-primary)] placeholder:text-[var(--ep-text-muted)] focus:border-[var(--ep-accent-gold)] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.06em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 border-t border-[var(--ep-border-neutral)] pt-5 text-center text-sm text-[var(--ep-text-secondary)]">
            New to Evenue?{' '}
            <Link
              to="/register"
              className="font-medium text-[var(--ep-accent-gold)] underline-offset-4 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
