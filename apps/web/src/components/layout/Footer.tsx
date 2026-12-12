import { Link } from 'react-router-dom';
import { EventPulseLogo } from '../brand/EventPulseLogo';

export function Footer() {
  return (
    <footer className="border-t border-[var(--ep-border-subtle)] bg-[var(--ep-bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <EventPulseLogo variant="full" size="sm" />
            <p className="max-w-md text-sm leading-relaxed text-[var(--ep-text-secondary)]">
              Curated live entertainment, cultural showcases, and flagship conferences across India.
              Reserved with atomic seat integrity and transparent booking records.
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--ep-accent-gold)]">
              Discover
            </p>
            <ul className="space-y-2 text-sm text-[var(--ep-text-secondary)]">
              <li>
                <Link to="/" className="hover:text-[var(--ep-text-primary)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/explore"
                  className="hover:text-[var(--ep-text-primary)] transition-colors"
                >
                  Explore Events
                </Link>
              </li>
              <li>
                <Link
                  to="/bookings"
                  className="hover:text-[var(--ep-text-primary)] transition-colors"
                >
                  Booking History
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--ep-accent-gold)]">
              Account
            </p>
            <ul className="space-y-2 text-sm text-[var(--ep-text-secondary)]">
              <li>
                <Link
                  to="/profile"
                  className="hover:text-[var(--ep-text-primary)] transition-colors"
                >
                  Profile
                </Link>
              </li>
              <li>
                <Link
                  to="/settings"
                  className="hover:text-[var(--ep-text-primary)] transition-colors"
                >
                  Settings &amp; Theme
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--ep-border-neutral)] pt-6 text-xs text-[var(--ep-text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Evenue. All rights reserved.</p>
          <p>Find your scene. Discover. Book. Experience.</p>
        </div>
      </div>
    </footer>
  );
}
