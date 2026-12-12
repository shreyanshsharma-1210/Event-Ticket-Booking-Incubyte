import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Moon, Monitor, Settings, Sun, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../../contexts/auth-context';
import { useTheme, type ThemePreference } from '../../contexts/theme-context';
import { EventPulseLogo } from '../brand/EventPulseLogo';
import { Footer } from './Footer';

interface AppLayoutProps {
  children: ReactNode;
}

const NEXT_THEME: Record<ThemePreference, ThemePreference> = {
  dark: 'light',
  light: 'system',
  system: 'dark',
};

export function AppLayout({ children }: AppLayoutProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { preference, resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const cycleTheme = () => {
    setTheme(NEXT_THEME[preference]);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex h-8 items-center rounded-full px-4 text-xs font-medium tracking-[0.02em] transition-colors ${
      isActive
        ? 'bg-[var(--ep-accent)] text-[var(--ep-accent-contrast)]'
        : 'text-[var(--ep-text-secondary)] hover:text-[var(--ep-text-primary)]'
    }`;

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center rounded-full px-3.5 py-2 text-xs font-medium tracking-[0.02em] transition-colors ${
      isActive
        ? 'bg-[var(--ep-accent-tint)] text-[var(--ep-accent)]'
        : 'text-[var(--ep-text-secondary)] hover:text-[var(--ep-text-primary)]'
    }`;

  const themeIcon =
    preference === 'system' ? (
      <Monitor className="h-4 w-4" />
    ) : resolvedTheme === 'dark' ? (
      <Moon className="h-4 w-4" />
    ) : (
      <Sun className="h-4 w-4" />
    );

  return (
    <div className="min-h-screen overflow-x-hidden flex flex-col bg-[var(--ep-bg-primary)] text-[var(--ep-text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:border focus:border-[var(--ep-accent-gold)] focus:bg-[var(--ep-bg-elevated)] focus:px-3 focus:py-2 focus:text-sm focus:text-[var(--ep-text-primary)]"
      >
        Skip to main content
      </a>

      <header
        role="banner"
        className="sticky top-0 z-40 border-b border-[var(--ep-glass-border)] bg-[var(--ep-glass-bg)] backdrop-blur-md"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            aria-label="Evenue"
            onClick={() => setMobileOpen(false)}
            className="inline-flex h-9 shrink-0 items-center focus-visible:outline-2 focus-visible:outline-[var(--ep-accent)]"
          >
            <EventPulseLogo variant="full" size="sm" />
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-1 rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)]/85 p-1"
          >
            {isAuthenticated ? (
              <>
                <NavLink to="/" end className={navLinkClass}>
                  Events
                </NavLink>
                <NavLink to="/explore" className={navLinkClass}>
                  Explore
                </NavLink>
                <NavLink to="/bookings" className={navLinkClass}>
                  My Bookings
                </NavLink>
                {user?.role === 'admin' && (
                  <NavLink to="/admin" className={navLinkClass}>
                    Admin
                  </NavLink>
                )}
              </>
            ) : (
              <>
                <NavLink to="/login" className={navLinkClass}>
                  Sign in
                </NavLink>
                <NavLink to="/register" className={navLinkClass}>
                  Register
                </NavLink>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Switch theme (current: ${preference})`}
              title={`Theme: ${preference}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] px-3.5 text-xs font-medium text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-text-primary)] transition-colors"
            >
              {themeIcon}
              <span className="hidden lg:inline capitalize">{preference}</span>
            </button>

            {isAuthenticated && (
              <div className="hidden lg:flex items-center gap-2">
                <Link
                  to="/profile"
                  aria-label="Profile"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] px-3.5 text-xs font-medium text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-text-primary)] transition-colors"
                >
                  <UserIcon className="h-3.5 w-3.5 text-[var(--ep-accent)]" />
                  <span className="max-w-[120px] truncate">{user?.name}</span>
                </Link>
                <Link
                  to="/settings"
                  aria-label="Settings"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-secondary)] hover:border-[var(--ep-accent)] hover:text-[var(--ep-text-primary)] transition-colors"
                >
                  <Settings className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex h-9 items-center rounded-full border border-[var(--ep-border-strong)] px-4 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent)] hover:bg-[var(--ep-accent)] hover:text-[var(--ep-accent-contrast)] transition-colors"
                >
                  Sign out
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] text-[var(--ep-text-primary)]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)] px-4 py-4 lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/"
                    end
                    onClick={() => setMobileOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    Events
                  </NavLink>
                  <NavLink
                    to="/explore"
                    onClick={() => setMobileOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    Explore
                  </NavLink>
                  <NavLink
                    to="/bookings"
                    onClick={() => setMobileOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    My Bookings
                  </NavLink>
                  {user?.role === 'admin' && (
                    <NavLink
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className={mobileNavLinkClass}
                    >
                      Admin
                    </NavLink>
                  )}
                  <NavLink
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    Profile ({user?.name})
                  </NavLink>
                  <NavLink
                    to="/settings"
                    onClick={() => setMobileOpen(false)}
                    className={mobileNavLinkClass}
                  >
                    Settings
                  </NavLink>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-2 w-full rounded-full border border-[var(--ep-border-strong)] py-2.5 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent)]"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <NavLink
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass}
                  >
                    Sign in
                  </NavLink>
                  <NavLink
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className={navLinkClass}
                  >
                    Register
                  </NavLink>
                </>
              )}
            </div>
          </nav>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />
    </div>
  );
}
