import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

describe('Feature 6 — Search & combined filtering', () => {
  it('submits combined search filters, handles empty results, and resets back to all events', async () => {
    seedSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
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
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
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

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Neon Symphony' })).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/search by name/i), 'Jazz');
    await user.type(screen.getByLabelText(/venue/i), 'Delhi');
    await user.click(screen.getByRole('button', { name: /^concert$/i }));
    await user.type(screen.getByLabelText(/min price/i), '20');
    await user.type(screen.getByLabelText(/max price/i), '80');
    await user.click(screen.getByRole('button', { name: /apply filters/i }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringMatching(
          /\/events\/search\?.*name=Jazz.*venue=Delhi.*category=concert.*minPrice=20.*maxPrice=80/,
        ),
        expect.anything(),
      );
      expect(screen.getByText(/no upcoming events found/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Neon Symphony' })).toBeInTheDocument();
    });

    fetchSpy.mockRestore();
  });
});
