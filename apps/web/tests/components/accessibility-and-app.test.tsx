import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../../src/App';

describe('Feature 11 — App routing, accessibility & responsive navigation', () => {
  it('toggles accessible mobile navigation drawer with aria-expanded', async () => {
    const user = userEvent.setup();
    localStorage.setItem('eventpulse_token', 'tok-admin');
    localStorage.setItem(
      'eventpulse_user',
      JSON.stringify({ id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'admin' }),
    );

    render(
      <MemoryRouter initialEntries={['/unknown-route']}>
        <AppRoutes />
      </MemoryRouter>,
    );

    // Unknown route renders accessible NotFound fallback
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();

    const toggle = screen.getByRole('button', { name: /open navigation menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(screen.getByRole('button', { name: /close navigation menu/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('navigation', { name: /mobile navigation/i })).toBeInTheDocument();
  });
});
