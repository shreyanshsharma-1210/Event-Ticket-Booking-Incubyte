import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { EventDetailPage } from '../../src/pages/EventDetailPage';

function seedSession() {
  localStorage.setItem('eventpulse_token', 'tok-user');
  localStorage.setItem(
    'eventpulse_user',
    JSON.stringify({ id: 'u1', name: 'Jane', email: 'jane@example.com', role: 'user' }),
  );
}

describe('Feature 7 — Event details & ticket quantity selection', () => {
  it('renders event details and calculates exact integer-cents booking total', async () => {
    seedSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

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
              ticketPrice: 19.99,
              seatsAvailable: 4,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <MemoryRouter initialEntries={['/events/e1']}>
        <AuthProvider>
          <Routes>
            <Route path="/events/:id" element={<EventDetailPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Neon Symphony' })).toBeInTheDocument();
    });

    const qtyInput = screen.getByLabelText(/ticket quantity/i);
    expect(qtyInput).toHaveValue(1);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('$19.99');

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    expect(qtyInput).toHaveValue(3);
    expect(screen.getByTestId('booking-total')).toHaveTextContent('$59.97');

    // Exceeding available seats shows validation message and disables confirm
    await user.clear(qtyInput);
    await user.type(qtyInput, '5');
    expect(screen.getByRole('alert')).toHaveTextContent(/exceeds available seats/i);
    expect(screen.getByRole('button', { name: /confirm booking/i })).toBeDisabled();

    fetchSpy.mockRestore();
  });

  it('disables booking CTA when event is sold out', async () => {
    seedSession();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          events: [
            {
              id: 'e2',
              eventCode: 'CON-2',
              name: 'Sold Out Concert',
              venue: 'Arena',
              category: 'concert',
              eventDate: future,
              ticketPrice: 25,
              seatsAvailable: 0,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <MemoryRouter initialEntries={['/events/e2']}>
        <AuthProvider>
          <Routes>
            <Route path="/events/:id" element={<EventDetailPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Sold Out Concert' })).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();

    fetchSpy.mockRestore();
  });

  it('disables booking CTA when event has already started', async () => {
    seedSession();
    const past = new Date(Date.now() - 86_400_000).toISOString();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          events: [
            {
              id: 'e3',
              eventCode: 'CON-3',
              name: 'Started Concert',
              venue: 'Arena',
              category: 'concert',
              eventDate: past,
              ticketPrice: 25,
              seatsAvailable: 10,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <MemoryRouter initialEntries={['/events/e3']}>
        <AuthProvider>
          <Routes>
            <Route path="/events/:id" element={<EventDetailPage />} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Started Concert' })).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /event started/i })).toBeDisabled();

    fetchSpy.mockRestore();
  });
});
