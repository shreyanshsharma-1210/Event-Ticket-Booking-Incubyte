import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Circle } from 'lucide-react';
import { registerUser } from '../services/authService';
import { ApiClientError } from '../services/apiClient';
import { getPasswordChecks, getPasswordPolicyError, isValidEmail } from '../utils/validation';
import { EventPulseLogo } from '../components/brand/EventPulseLogo';
import { Alert } from '../components/ui/Alert';

export function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touchedPassword, setTouchedPassword] = useState(false);
  const [touchedConfirm, setTouchedConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const pwChecks = getPasswordChecks(password);
  const passwordInlineError =
    touchedPassword && password.length > 0 ? getPasswordPolicyError(password) : null;
  const confirmInlineError =
    touchedConfirm && confirmPassword !== password ? 'Passwords do not match.' : null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setTouchedPassword(true);
    setTouchedConfirm(true);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError('Name is required.');
      return;
    }
    if (trimmedName.length > 120) {
      setError('Name must be 120 characters or fewer.');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    const pwErr = getPasswordPolicyError(password);
    if (pwErr) {
      setError(pwErr);
      return;
    }
    if (confirmPassword !== password) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await registerUser({ name: trimmedName, email: trimmedEmail, password });
      setSuccess('Account created! You can now sign in.');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Unable to create account. Please try again.');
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
          Membership Invitation
        </p>
        <h1 className="font-display text-4xl font-semibold leading-tight text-[var(--ep-text-primary)] sm:text-5xl">
          Reserve your seat before the curtain rises.
        </h1>
        <p className="max-w-lg text-base leading-relaxed text-[var(--ep-text-secondary)]">
          Create your Evenue profile to explore upcoming concerts, festivals, theatre, and
          conferences with real-time seat availability.
        </p>
      </div>

      <div className="lg:col-span-6">
        <div className="border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 sm:p-10 shadow-[var(--ep-shadow-elevated)]">
          <div className="space-y-1.5 border-b border-[var(--ep-border-subtle)] pb-5">
            <h2 className="font-display text-3xl font-semibold text-[var(--ep-text-primary)]">
              Create your account
            </h2>
            <p className="text-sm text-[var(--ep-text-secondary)]">
              Join Evenue to book and manage your live experiences.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            {error && <Alert variant="error">{error}</Alert>}
            {success && (
              <Alert variant="success">
                {success}{' '}
                <Link to="/login" className="font-semibold underline underline-offset-4">
                  Sign in now
                </Link>
              </Alert>
            )}

            <div>
              <label
                htmlFor="register-name"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]"
              >
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aarav Mehta"
                className="mt-1.5 w-full rounded-sm border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ep-text-primary)] placeholder:text-[var(--ep-text-muted)] focus:border-[var(--ep-accent-gold)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]"
              >
                Email
              </label>
              <input
                id="register-email"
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
                htmlFor="register-password"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                required
                aria-invalid={Boolean(passwordInlineError)}
                aria-describedby="register-password-policy"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (!touchedPassword) setTouchedPassword(true);
                }}
                placeholder="8–12 chars with upper, lower, digit & symbol"
                className="mt-1.5 w-full rounded-sm border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ep-text-primary)] placeholder:text-[var(--ep-text-muted)] focus:border-[var(--ep-accent-gold)] focus:outline-none"
              />
              {passwordInlineError && (
                <p className="mt-1.5 text-xs text-[var(--ep-danger)]">{passwordInlineError}</p>
              )}
              <ul
                id="register-password-policy"
                className="mt-2.5 grid gap-1.5 text-[11px] text-[var(--ep-text-secondary)] sm:grid-cols-2"
              >
                {[
                  { ok: pwChecks.minLength && pwChecks.maxLength, label: '8–12 characters' },
                  { ok: pwChecks.hasUpper, label: 'One uppercase letter (A–Z)' },
                  { ok: pwChecks.hasLower, label: 'One lowercase letter (a–z)' },
                  { ok: pwChecks.hasDigit, label: 'One number (0–9)' },
                  { ok: pwChecks.hasSpecial, label: 'One special character' },
                  { ok: pwChecks.noSpaces, label: 'No spaces' },
                ].map((rule) => (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-1.5 ${
                      rule.ok ? 'text-[var(--ep-success)]' : 'text-[var(--ep-text-muted)]'
                    }`}
                  >
                    {rule.ok ? (
                      <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                    ) : (
                      <Circle className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{rule.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-secondary)]"
              >
                Confirm password
              </label>
              <input
                id="register-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                aria-invalid={Boolean(confirmInlineError)}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (!touchedConfirm) setTouchedConfirm(true);
                }}
                placeholder="Re-enter your password"
                className="mt-1.5 w-full rounded-sm border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] px-3.5 py-2.5 text-sm text-[var(--ep-text-primary)] placeholder:text-[var(--ep-text-muted)] focus:border-[var(--ep-accent-gold)] focus:outline-none"
              />
              {confirmInlineError && (
                <p className="mt-1.5 text-xs text-[var(--ep-danger)]">{confirmInlineError}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="h-11 w-full rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.06em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] disabled:opacity-50 transition-colors"
            >
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 border-t border-[var(--ep-border-neutral)] pt-5 text-center text-sm text-[var(--ep-text-secondary)]">
            Already a member?{' '}
            <Link
              to="/login"
              className="font-medium text-[var(--ep-accent-gold)] underline-offset-4 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
