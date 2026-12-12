import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { MyBookingsPage } from '../../src/pages/MyBookingsPage';

function seedSession() {
  localStorage.setItem('eventpulse_token', 'tok-user');
  localStorage.setItem(
    'eventpulse_user',
    JSON.stringify({ id: 'u1', name: 'Jane', email: 'jane@example.com', role: 'user' }),
  );
}

describe('Feature 9 — My Bookings & cancellation', () => {
  it('renders confirmed and cancelled bookings and cancels an eligible booking', async () => {
    seedSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();
    const past = new Date(Date.now() - 86_400_000).toISOString();

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            bookings: [
              {
                id: 'b1',
                userId: 'u1',
                eventId: 'e1',
                tickets: 2,
                unitPriceAtBooking: 25,
                totalPrice: 50,
                status: 'confirmed',
                bookedAt: new Date().toISOString(),
                cancelledAt: null,
                event: {
                  eventCode: 'CON-1',
                  name: 'Future Concert',
                  venue: 'Arena',
                  category: 'concert',
                  eventDate: future,
                },
              },
              {
                id: 'b2',
                userId: 'u1',
                eventId: 'e2',
                tickets: 1,
                unitPriceAtBooking: 30,
                totalPrice: 30,
                status: 'cancelled',
                bookedAt: new Date().toISOString(),
                cancelledAt: new Date().toISOString(),
                event: {
                  eventCode: 'CON-2',
                  name: 'Cancelled Show',
                  venue: 'Hall',
                  category: 'theatre',
                  eventDate: future,
                },
              },
              {
                id: 'b3',
                userId: 'u1',
                eventId: 'e3',
                tickets: 1,
                unitPriceAtBooking: 20,
                totalPrice: 20,
                status: 'confirmed',
                bookedAt: new Date().toISOString(),
                cancelledAt: null,
                event: {
                  eventCode: 'CON-3',
                  name: 'Started Event',
                  venue: 'Dome',
                  category: 'sports',
                  eventDate: past,
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            booking: {
              id: 'b1',
              userId: 'u1',
              eventId: 'e1',
              tickets: 2,
              unitPriceAtBooking: 25,
              totalPrice: 50,
              status: 'cancelled',
              bookedAt: new Date().toISOString(),
              cancelledAt: new Date().toISOString(),
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <MyBookingsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Future Concert')).toBeInTheDocument();
    });

    expect(screen.getByText('Cancelled Show')).toBeInTheDocument();
    expect(screen.getByText('Started Event')).toBeInTheDocument();
    expect(screen.getByText(/₹50\.00/)).toBeInTheDocument();

    // Only b1 is eligible for cancellation
    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(cancelButtons[0]);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Booking cancelled.');
      expect(screen.getByRole('status')).not.toHaveTextContent(/seats restored/i);
    });
    expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();

    fetchSpy.mockRestore();
  });

  it('renders empty state when user has no bookings', async () => {
    seedSession();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ bookings: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <MyBookingsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText(/no bookings yet/i)).toBeInTheDocument();
    });
    fetchSpy.mockRestore();
  });

  it('shows error alert when cancellation fails on the server', async () => {
    seedSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            bookings: [
              {
                id: 'b1',
                userId: 'u1',
                eventId: 'e1',
                tickets: 1,
                unitPriceAtBooking: 25,
                totalPrice: 25,
                status: 'confirmed',
                bookedAt: new Date().toISOString(),
                cancelledAt: null,
                event: {
                  eventCode: 'CON-1',
                  name: 'Future Concert',
                  venue: 'Arena',
                  category: 'concert',
                  eventDate: future,
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: { code: 'BOOKING_ALREADY_CANCELLED', message: 'Booking is already cancelled.' },
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <MyBookingsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /cancel booking/i })).toBeInTheDocument();
    });
    await user.click(screen.getByRole('button', { name: /cancel booking/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/already cancelled/i);
    });
    fetchSpy.mockRestore();
  });

  it('opens View Ticket modal with all 9 QR tickets for a confirmed booking and hides it for cancelled bookings', async () => {
    seedSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const ticketsPayload = Array.from({ length: 9 }, (_, i) => ({
      ticketNumber: `EP-B9000000-${String(i + 1).padStart(2, '0')}`,
      ticketIndex: i + 1,
      status: 'valid',
      qrToken: `ep1.b9000000.${i + 1}.signedmac${i + 1}`,
    }));

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            bookings: [
              {
                id: 'b9',
                userId: 'u1',
                eventId: 'e1',
                tickets: 9,
                unitPriceAtBooking: 499,
                totalPrice: 4491,
                status: 'confirmed',
                bookedAt: new Date().toISOString(),
                cancelledAt: null,
                event: {
                  eventCode: 'GALA-9',
                  name: 'Nine Ticket Gala',
                  venue: 'Grand Hall',
                  category: 'concert',
                  eventDate: future,
                },
              },
              {
                id: 'b2',
                userId: 'u1',
                eventId: 'e2',
                tickets: 1,
                unitPriceAtBooking: 200,
                totalPrice: 200,
                status: 'cancelled',
                bookedAt: new Date().toISOString(),
                cancelledAt: new Date().toISOString(),
                event: {
                  eventCode: 'CAN-1',
                  name: 'Cancelled Gala',
                  venue: 'Side Hall',
                  category: 'theatre',
                  eventDate: future,
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            booking: {
              id: 'b9',
              userId: 'u1',
              eventId: 'e1',
              tickets: 9,
              unitPriceAtBooking: 499,
              totalPrice: 4491,
              status: 'confirmed',
              bookedAt: new Date().toISOString(),
              cancelledAt: null,
              event: {
                eventCode: 'GALA-9',
                name: 'Nine Ticket Gala',
                venue: 'Grand Hall',
                category: 'concert',
                eventDate: future,
              },
            },
            tickets: ticketsPayload,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <MyBookingsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Nine Ticket Gala')).toBeInTheDocument();
    });

    // Only the confirmed booking should have a View Ticket button
    const viewButtons = screen.getAllByRole('button', { name: /view ticket/i });
    expect(viewButtons).toHaveLength(1);

    await user.click(viewButtons[0]);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('EP-B9000000-01')).toBeInTheDocument();
      expect(screen.getByText('EP-B9000000-09')).toBeInTheDocument();
    });

    expect(screen.getByText('Pass 1 of 9')).toBeInTheDocument();
    expect(screen.getByText('Pass 9 of 9')).toBeInTheDocument();
    expect(screen.getAllByAltText(/QR code for ticket/i)).toHaveLength(9);

    fetchSpy.mockRestore();
  });
});
