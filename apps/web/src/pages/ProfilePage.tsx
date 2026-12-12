import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, LogOut, Mail, Settings, Ticket, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/auth-context';

function getInitials(name?: string): string {
  if (!name) return 'E';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <header className="border-b border-[var(--ep-border-subtle)] pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--ep-accent-gold)]">
          Personal Account
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[var(--ep-text-primary)] sm:text-5xl">
          Profile
        </h1>
        <p className="mt-2 text-sm text-[var(--ep-text-secondary)]">
          Your personal Evenue details and quick access to bookings and preferences.
        </p>
      </header>

      <section className="rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 sm:p-10 shadow-[var(--ep-shadow-elevated)] space-y-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between border-b border-[var(--ep-border-neutral)] pb-8">
          <div className="flex items-center gap-5">
            <div
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[var(--ep-border-strong)] bg-[var(--ep-bg-primary)] font-display text-2xl text-[var(--ep-accent)]"
            >
              {getInitials(user?.name)}
            </div>
            <div>
              <h2 className="font-display text-2xl sm:text-3xl text-[var(--ep-text-primary)]">
                {user?.name}
              </h2>
              <p className="mt-1 text-sm text-[var(--ep-text-secondary)]">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--ep-border-strong)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent)] hover:bg-[var(--ep-accent)] hover:text-[var(--ep-accent-contrast)] transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>

        <dl className="grid gap-5 sm:grid-cols-2">
          <div className="border border-[var(--ep-border-neutral)] bg-[var(--ep-bg-primary)] p-5">
            <dt className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
              <UserIcon className="h-3.5 w-3.5 text-[var(--ep-accent-gold)]" />
              <span>Full Name</span>
            </dt>
            <dd className="mt-2.5 text-base font-medium text-[var(--ep-text-primary)]">
              {user?.name}
            </dd>
          </div>

          <div className="border border-[var(--ep-border-neutral)] bg-[var(--ep-bg-primary)] p-5">
            <dt className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
              <Mail className="h-3.5 w-3.5 text-[var(--ep-accent-gold)]" />
              <span>Email Address</span>
            </dt>
            <dd className="mt-2.5 text-base font-medium text-[var(--ep-text-primary)]">
              {user?.email}
            </dd>
          </div>
        </dl>

        <div className="grid gap-4 border-t border-[var(--ep-border-neutral)] pt-6 sm:grid-cols-2">
          <Link
            to="/bookings"
            className="group flex items-center justify-between rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] p-5 hover:border-[var(--ep-accent)] transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <Ticket className="h-5 w-5 text-[var(--ep-accent)]" />
              <div>
                <p className="text-sm font-semibold text-[var(--ep-text-primary)]">My Bookings</p>
                <p className="text-xs text-[var(--ep-text-secondary)]">
                  View upcoming tickets and receipts
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--ep-text-muted)] group-hover:text-[var(--ep-accent)] transition-colors" />
          </Link>

          <Link
            to="/settings"
            className="group flex items-center justify-between rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] p-5 hover:border-[var(--ep-accent)] transition-colors"
          >
            <div className="flex items-center gap-3.5">
              <Settings className="h-5 w-5 text-[var(--ep-accent)]" />
              <div>
                <p className="text-sm font-semibold text-[var(--ep-text-primary)]">
                  Appearance &amp; Settings
                </p>
                <p className="text-xs text-[var(--ep-text-secondary)]">
                  Choose light, dark, or system theme
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--ep-text-muted)] group-hover:text-[var(--ep-accent)] transition-colors" />
          </Link>
        </div>
      </section>
    </div>
  );
}
