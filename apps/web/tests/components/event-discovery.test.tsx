import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { EventsPage } from '../../src/pages/EventsPage';

function seedSession() {
  localStorage.setItem('eventpulse_token', 'tok-user');
  localStorage.setItem(
    'eventpulse_user',
    JSON.stringify({ id: 'u1', name: 'Jane', email: 'jane@example.com', role: 'user' }),
  );
}

describe('Feature 5 — Event discovery & event cards', () => {
  it('shows loading state then renders upcoming, sold-out, and started event cards', async () => {
    seedSession();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();
    const past = new Date(Date.now() - 86_400_000).toISOString();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          events: [
            {
              id: 'e1',
              eventCode: 'CON-1',
              name: 'Neon Symphony',
              venue: 'Bengaluru Dome',
              category: 'concert',
              eventDate: future,
              ticketPrice: 49.99,
              seatsAvailable: 25,
            },
            {
              id: 'e2',
              eventCode: 'CON-2',
              name: 'Sold Out Show',
              venue: 'Mumbai Arena',
              category: 'concert',
              eventDate: future,
              ticketPrice: 30,
              seatsAvailable: 0,
            },
            {
              id: 'e3',
              eventCode: 'CON-3',
              name: 'Already Started',
              venue: 'Delhi Stage',
              category: 'theatre',
              eventDate: past,
              ticketPrice: 20,
              seatsAvailable: 10,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <EventsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/finding events near you/i);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Neon Symphony' })).toBeInTheDocument();
    });

    // Featured carousel displays Neon Symphony without duplicating it in the remaining grid
    const hero = screen.getByRole('region', { name: /featured events/i });
    expect(within(hero).getByText(/Bengaluru Dome/)).toBeInTheDocument();
    expect(within(hero).getByText(/₹49\.99/)).toBeInTheDocument();
    expect(within(hero).getByText(/25 seats left/i)).toBeInTheDocument();
    expect(within(hero).getByRole('link', { name: /reserve seats/i })).toHaveAttribute(
      'href',
      '/events/e1',
    );

    const grid = screen.getByRole('region', { name: /upcoming events/i });
    expect(within(grid).queryByText('Neon Symphony')).not.toBeInTheDocument();
    expect(within(grid).getByRole('button', { name: /sold out/i })).toBeDisabled();
    expect(within(grid).getByRole('button', { name: /event started/i })).toBeDisabled();

    fetchSpy.mockRestore();
  });

  it('renders empty state when no upcoming events exist and error state on API failure', async () => {
    seedSession();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ error: { code: 'SERVER_ERROR', message: 'Failed to load events.' } }),
          { status: 500, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    const { unmount } = render(
      <MemoryRouter>
        <AuthProvider>
          <EventsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/no upcoming events found/i)).toBeInTheDocument();
    });
    unmount();

    render(
      <MemoryRouter>
        <AuthProvider>
          <EventsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/failed to load events/i);
    });

    fetchSpy.mockRestore();
  });
});
