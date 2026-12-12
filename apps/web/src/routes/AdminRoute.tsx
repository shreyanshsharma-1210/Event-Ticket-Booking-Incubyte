import type { ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../contexts/auth-context';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-8 sm:p-10 text-center space-y-5 shadow-[var(--ep-shadow-elevated)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-[var(--ep-border-strong)] bg-[var(--ep-bg-primary)] text-[var(--ep-accent-gold)]">
            <Lock className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--ep-accent-gold)]">
              Restricted Area
            </p>
            <h1 className="font-display text-3xl font-semibold text-[var(--ep-text-primary)]">
              Access Unavailable
            </h1>
          </div>
          <Alert variant="error">Administrator privileges are required to view this page.</Alert>
          <div className="pt-2">
            <Link
              to="/"
              className="inline-flex h-10 items-center rounded-full bg-[var(--ep-accent)] px-6 text-xs font-semibold tracking-[0.04em] text-[var(--ep-accent-contrast)] hover:bg-[var(--ep-accent-hover)] transition-colors"
            >
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
