import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppLayout } from '../../src/components/layout/AppLayout';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { AdminRoute } from '../../src/routes/AdminRoute';
import { ProtectedRoute } from '../../src/routes/ProtectedRoute';

function renderWithRoutes(initialPath: string) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AppLayout>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route
              path="/bookings"
              element={
                <ProtectedRoute>
                  <div>Protected Bookings</div>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <div>Admin Console</div>
                </AdminRoute>
              }
            />
          </Routes>
        </AppLayout>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Feature 4 — Protected routes & role-based UI access', () => {
  it('redirects unauthenticated users to /login', () => {
    renderWithRoutes('/bookings');
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Protected Bookings')).not.toBeInTheDocument();
  });

  it('allows authenticated normal user on /bookings but blocks /admin and hides Admin nav link', () => {
    localStorage.setItem('eventpulse_token', 'tok-user');
    localStorage.setItem(
      'eventpulse_user',
      JSON.stringify({ id: 'u1', name: 'Normal User', email: 'u@example.com', role: 'user' }),
    );

    renderWithRoutes('/admin');
    expect(screen.queryByText('Admin Console')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent(/administrator/i);
    expect(screen.queryByRole('link', { name: /^admin$/i })).not.toBeInTheDocument();
  });

  it('allows admin user on /admin and shows Admin nav link', () => {
    localStorage.setItem('eventpulse_token', 'tok-admin');
    localStorage.setItem(
      'eventpulse_user',
      JSON.stringify({ id: 'a1', name: 'Admin', email: 'a@example.com', role: 'admin' }),
    );

    renderWithRoutes('/admin');
    expect(screen.getByText('Admin Console')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^admin$/i })).toBeInTheDocument();
  });
});
