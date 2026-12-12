import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AppLayout } from '../../src/components/layout/AppLayout';
import { ErrorBoundary } from '../../src/components/ui/ErrorBoundary';
import { Alert } from '../../src/components/ui/Alert';
import { Spinner } from '../../src/components/ui/Spinner';
import { AuthProvider } from '../../src/contexts/AuthContext';

function BrokenChild(): never {
  throw new Error('Unexpected UI crash');
}

describe('Feature 1 — Frontend foundation', () => {
  it('renders AppLayout with brand, navigation landmark, and main content', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <AppLayout>
            <p>Dashboard content</p>
          </AppLayout>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: /main navigation/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /EventPulse/i })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('Dashboard content');
  });

  it('catches render errors in ErrorBoundary and displays fallback message', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent(/something went wrong/i);
    spy.mockRestore();
  });

  it('renders Alert and Spinner primitives with accessible roles', () => {
    render(
      <div>
        <Alert variant="error">Invalid request</Alert>
        <Spinner label="Loading events..." />
      </div>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid request');
    expect(screen.getByRole('status')).toHaveTextContent('Loading events...');
  });
});
