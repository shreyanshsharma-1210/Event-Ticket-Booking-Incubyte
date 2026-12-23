import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { ThemeProvider } from '../../src/contexts/ThemeContext';
import { EventPulseLogo } from '../../src/components/brand/EventPulseLogo';
import { SplashLoader } from '../../src/components/brand/SplashLoader';
import { AppLayout } from '../../src/components/layout/AppLayout';
import { ProfilePage } from '../../src/pages/ProfilePage';
import { SettingsPage } from '../../src/pages/SettingsPage';

function seedSession(role: 'user' | 'admin' = 'user') {
  localStorage.setItem('eventpulse_token', 'tok-test');
  localStorage.setItem(
    'eventpulse_user',
    JSON.stringify({
      id: role === 'admin' ? 'a-999' : 'u-123',
      name: role === 'admin' ? 'Ananya Rao' : 'Aarav Mehta',
      email: role === 'admin' ? 'ananya@example.com' : 'aarav@example.com',
      role,
    }),
  );
}

const TECHNICAL_TERMS = /backend scope|rest api|jwt|postgresql|endpoint|account id|u-123|a-999/i;

describe('Phase 2 — Brand, Theme, Profile & Settings', () => {
  it('renders dedicated LoadingEmblem only in SplashLoader and not in AppLayout/Profile/Settings', () => {
    seedSession('user');
    const { container } = render(
      <MemoryRouter>
        <AuthProvider>
          <AppLayout>
            <ProfilePage />
          </AppLayout>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(container.querySelector('[data-testid="loading-emblem"]')).toBeNull();

    const splash = render(<SplashLoader fullscreen />);
    const emblemEl = splash.getByTestId('loading-emblem');
    expect(emblemEl).toBeInTheDocument();
    expect(emblemEl.querySelectorAll('mask circle').length).toBe(3);
    expect(emblemEl.querySelector('g[transform="translate(3.5 3.5)"]')).not.toBeNull();
  });

  it('renders original vector SVG EventPulseLogo and SplashLoader without emojis or circular spinners', () => {
    const { container } = render(
      <>
        <EventPulseLogo variant="full" size="md" />
        <SplashLoader label="Finding events near you" />
      </>,
    );

    expect(screen.getByRole('img', { name: 'Evenue' })).toHaveAttribute(
      'src',
      '/brand/evenue-logo-dark.png',
    );
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(1);
    expect(container.querySelector('.animate-spin')).toBeNull();
    expect(screen.getByText('Find your scene. Discover. Book. Experience.')).toBeInTheDocument();
    expect(screen.getByText('Finding events near you')).toBeInTheDocument();
  });

  it('renders light-theme Evenue logo variant without a dark pill container', () => {
    const { container } = render(<EventPulseLogo variant="full" size="sm" tone="light" />);
    const logo = screen.getByRole('img', { name: 'Evenue' });
    expect(logo).toHaveAttribute('src', '/brand/evenue-logo-light.png');
    expect(container.querySelector('.bg-\\[\\#090909\\]')).toBeNull();
  });

  it('displays consumer-facing regular user profile without technical details and supports Sign out', async () => {
    seedSession('user');
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter initialEntries={['/profile']}>
        <AuthProvider>
          <Routes>
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: 'Profile' })).toBeInTheDocument();
    expect(screen.getAllByText('Aarav Mehta').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('aarav@example.com').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('link', { name: /my bookings/i })).toHaveAttribute('href', '/bookings');
    expect(screen.getByRole('link', { name: /appearance & settings/i })).toHaveAttribute(
      'href',
      '/settings',
    );
    expect(container.textContent).not.toMatch(TECHNICAL_TERMS);
    expect(container.textContent).not.toMatch(/\b(Administrator|Member)\b/i);

    await user.click(screen.getByRole('button', { name: /sign out/i }));
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
    expect(localStorage.getItem('eventpulse_token')).toBeNull();
  });

  it('displays admin user profile without exposing internal role labels or UUIDs', () => {
    seedSession('admin');
    const { container } = render(
      <MemoryRouter>
        <AuthProvider>
          <ProfilePage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getAllByText('Ananya Rao').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('ananya@example.com').length).toBeGreaterThanOrEqual(1);
    expect(container.textContent).not.toMatch(TECHNICAL_TERMS);
    expect(container.textContent).not.toMatch(/\b(Administrator|Member|admin)\b/i);
  });

  it('persists Light, Dark, and System theme selection and supports Sign out on SettingsPage', async () => {
    seedSession('user');
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter initialEntries={['/settings']}>
        <ThemeProvider>
          <AuthProvider>
            <Routes>
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/login" element={<div>Login Screen</div>} />
            </Routes>
          </AuthProvider>
        </ThemeProvider>
      </MemoryRouter>,
    );

    expect(container.textContent).not.toMatch(TECHNICAL_TERMS);

    await user.click(screen.getByRole('button', { name: /light \(porcelain & teal\)/i }));
    expect(localStorage.getItem('eventpulse_theme')).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    await user.click(screen.getByRole('button', { name: /system/i }));
    expect(localStorage.getItem('eventpulse_theme')).toBe('system');

    await user.click(screen.getByRole('button', { name: /dark \(obsidian\)/i }));
    expect(localStorage.getItem('eventpulse_theme')).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: /sign out/i }));
    expect(screen.getByText('Login Screen')).toBeInTheDocument();
  });
});
