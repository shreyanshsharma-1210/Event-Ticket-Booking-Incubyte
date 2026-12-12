import type { ReactNode } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../contexts/auth-context';

export function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-8">
        <Alert variant="error">Administrator privileges are required to access this page.</Alert>
        <Link to="/" className="inline-block text-sm font-semibold text-[#C7F464] hover:underline">
          Back to Events
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}
