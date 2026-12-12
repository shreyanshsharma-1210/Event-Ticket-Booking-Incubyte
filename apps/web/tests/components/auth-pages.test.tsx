import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppLayout } from '../../src/components/layout/AppLayout';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { LoginPage } from '../../src/pages/LoginPage';
import { RegisterPage } from '../../src/pages/RegisterPage';

describe('Feature 3 — Authentication pages & session management', () => {
  it('validates registration fields and handles successful registration and API errors', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: 'u1', name: 'Jane Doe', email: 'jane@example.com', role: 'user' },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: { code: 'EMAIL_ALREADY_EXISTS', message: 'Email already registered.' },
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <RegisterPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    // Client-side validation error for short password
    await user.type(screen.getByLabelText(/full name/i), 'Jane Doe');
    await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'short');
    await user.type(screen.getByLabelText(/^confirm password$/i), 'short');
    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/between 8 and 12 characters/i);

    // Confirm password mismatch check
    await user.clear(screen.getByLabelText(/^password$/i));
    await user.type(screen.getByLabelText(/^password$/i), 'StrongP@ss12');
    await user.clear(screen.getByLabelText(/^confirm password$/i));
    await user.type(screen.getByLabelText(/^confirm password$/i), 'Mismatch1!');
    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/passwords do not match/i);

    // Valid registration
    await user.clear(screen.getByLabelText(/^confirm password$/i));
    await user.type(screen.getByLabelText(/^confirm password$/i), 'StrongP@ss12');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/account created/i);
    });

    // Duplicate email API error
    await user.click(screen.getByRole('button', { name: /create account/i }));
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/email already registered/i);
    });

    fetchSpy.mockRestore();
  });

  it('logs in, stores session, displays API credential errors, and supports logout', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            token: 'jwt-abc',
            user: { id: 'u1', name: 'Jane Doe', email: 'jane@example.com', role: 'user' },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <AppLayout>
            <LoginPage />
          </AppLayout>
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
    await user.type(screen.getByLabelText(/password/i), 'WrongPass123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/invalid email or password/i);
    });

    await user.clear(screen.getByLabelText(/password/i));
    await user.type(screen.getByLabelText(/password/i), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(localStorage.getItem('eventpulse_token')).toBe('jwt-abc');
      expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /sign out/i }));
    expect(localStorage.getItem('eventpulse_token')).toBeNull();

    fetchSpy.mockRestore();
  });

  it('restores authenticated session from localStorage on initial mount', () => {
    localStorage.setItem('eventpulse_token', 'stored-jwt');
    localStorage.setItem(
      'eventpulse_user',
      JSON.stringify({ id: 'u9', name: 'Restored User', email: 'r@example.com', role: 'user' }),
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <AppLayout>
            <div>Home</div>
          </AppLayout>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByText('Restored User')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign out/i })).toBeInTheDocument();
  });
});
