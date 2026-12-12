import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Monitor, Moon, Sun, User as UserIcon } from 'lucide-react';
import { useAuth } from '../contexts/auth-context';
import { useTheme, type ThemePreference } from '../contexts/theme-context';

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  description: string;
  icon: typeof Moon;
}> = [
  {
    value: 'dark',
    label: 'Dark (Obsidian)',
    description: 'Deep Obsidian and Charcoal surfaces with Antique Gold accents.',
    icon: Moon,
  },
  {
    value: 'light',
    label: 'Light (Porcelain & Teal)',
    description: 'Crisp Porcelain and Pure White editorial surfaces with Petrol Teal accents.',
    icon: Sun,
  },
  {
    value: 'system',
    label: 'System',
    description: 'Automatically follows your device appearance preference.',
    icon: Monitor,
  },
];

export function SettingsPage() {
  const { user, logout } = useAuth();
  const { preference, resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <header className="border-b border-[var(--ep-border-subtle)] pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[var(--ep-accent-gold)]">
          Preferences
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-[var(--ep-text-primary)] sm:text-5xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-[var(--ep-text-secondary)]">
          Tailor your Evenue appearance and manage your active session.
        </p>
      </header>

      <section className="rounded-2xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-[var(--ep-text-primary)]">
            Appearance
          </h2>
          <p className="text-sm text-[var(--ep-text-secondary)]">
            Currently displaying <span className="capitalize font-medium">{resolvedTheme}</span>{' '}
            mode.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = preference === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setTheme(option.value)}
                className={`flex flex-col items-start gap-2.5 rounded-xl border p-5 text-left transition-all ${
                  active
                    ? 'border-[var(--ep-accent)] bg-[var(--ep-accent-tint)]'
                    : 'border-[var(--ep-border-subtle)] bg-[var(--ep-bg-primary)] hover:border-[var(--ep-border-strong)]'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon
                    className={`h-4 w-4 ${
                      active ? 'text-[var(--ep-accent)]' : 'text-[var(--ep-text-secondary)]'
                    }`}
                  />
                  {active && (
                    <span className="font-mono-meta text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ep-accent)]">
                      Active
                    </span>
                  )}
                </div>
                <span className="text-sm font-semibold text-[var(--ep-text-primary)]">
                  {option.label}
                </span>
                <span className="text-xs leading-relaxed text-[var(--ep-text-secondary)]">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="font-display text-2xl text-[var(--ep-text-primary)]">Account</h2>
            <p className="text-sm text-[var(--ep-text-secondary)]">
              Signed in as <strong className="text-[var(--ep-text-primary)]">{user?.name}</strong> (
              {user?.email})
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/profile"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--ep-border-subtle)] px-5 text-xs font-medium tracking-[0.04em] text-[var(--ep-text-primary)] hover:border-[var(--ep-accent)] transition-colors"
            >
              <UserIcon className="h-3.5 w-3.5 text-[var(--ep-accent)]" />
              <span>View Profile</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--ep-danger)]/50 px-5 text-xs font-semibold tracking-[0.04em] text-[var(--ep-danger)] hover:bg-[var(--ep-danger)]/10 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
