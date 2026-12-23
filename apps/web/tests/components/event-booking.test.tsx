import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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

describe('Feature 8 — Booking & confirmation', () => {
  it('submits booking to POST /api/events/:id/book, prevents duplicate submit, and shows backend confirmation', async () => {
    seedSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    let resolveBooking!: (val: Response) => void;
    const bookingPromise = new Promise<Response>((resolve) => {
      resolveBooking = resolve;
    });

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
                ticketPrice: 25,
                seatsAvailable: 10,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockImplementationOnce(() => bookingPromise);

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

    await user.click(screen.getByRole('button', { name: /increase tickets/i }));
    await user.click(screen.getByRole('button', { name: /^book tickets$/i }));

    // Review dialog open, POST /book NOT called yet
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/review your booking/i)).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Click Confirm Booking inside the review dialog
    const confirmBtn = screen.getByRole('button', { name: /confirm booking/i });
    await user.click(confirmBtn);

    // Button disabled with compact action-loading state while in-flight
    expect(screen.getByRole('button', { name: /confirming/i })).toBeDisabled();

    resolveBooking(
      new Response(
        JSON.stringify({
          booking: {
            id: 'b-101',
            userId: 'u1',
            eventId: 'e1',
            tickets: 2,
            unitPriceAtBooking: 25,
            totalPrice: 50,
            status: 'confirmed',
            bookedAt: new Date().toISOString(),
            cancelledAt: null,
          },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toHaveTextContent(/booking confirmed/i);
      expect(screen.getByTestId('booking-success-checkmark')).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /view ticket/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /done/i })).toBeInTheDocument();
    expect(screen.getByText(/8 seats currently available/i)).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringMatching(/\/events\/e1\/book$/),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ tickets: 2 }),
      }),
    );

    fetchSpy.mockRestore();
  });

  it('cancelling the review dialog does not create a booking', async () => {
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
              ticketPrice: 25,
              seatsAvailable: 10,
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

    await user.click(screen.getByRole('button', { name: /^book tickets$/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    fetchSpy.mockRestore();
  });

  it('displays backend error message and refreshes availability when booking fails', async () => {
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
                ticketPrice: 25,
                seatsAvailable: 5,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'INSUFFICIENT_SEATS',
              message: 'Requested ticket count exceeds available seats.',
            },
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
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
                ticketPrice: 25,
                seatsAvailable: 2,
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

    await user.click(screen.getByRole('button', { name: /^book tickets$/i }));
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/exceeds available seats/i);
      expect(screen.getByText(/2 seats currently available/i)).toBeInTheDocument();
    });

    fetchSpy.mockRestore();
  });

  it.each([4, 5])(
    'allows booking %i tickets (within the 5-ticket maximum)',
    async (ticketCount) => {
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
                  ticketPrice: 20,
                  seatsAvailable: 10,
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
                id: `b-${ticketCount}`,
                userId: 'u1',
                eventId: 'e1',
                tickets: ticketCount,
                unitPriceAtBooking: 20,
                totalPrice: ticketCount * 20,
                status: 'confirmed',
                bookedAt: new Date().toISOString(),
                cancelledAt: null,
              },
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } },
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
      const increaseBtn = screen.getByRole('button', { name: /increase tickets/i });
      for (let i = 1; i < ticketCount; i += 1) {
        await user.click(increaseBtn);
      }
      expect(qtyInput).toHaveValue(ticketCount);

      await user.click(screen.getByRole('button', { name: /^book tickets$/i }));
      expect(screen.getByRole('dialog')).toHaveTextContent(/review your booking/i);

      await user.click(screen.getByRole('button', { name: /confirm booking/i }));

      await waitFor(() => {
        expect(screen.getByRole('dialog')).toHaveTextContent(/booking confirmed/i);
      });

      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringMatching(/\/events\/e1\/book$/),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ tickets: ticketCount }),
        }),
      );

      fetchSpy.mockRestore();
    },
  );

  it('shows a popup dialog when attempting to buy 6 tickets via + button or manual input', async () => {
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
              ticketPrice: 20,
              seatsAvailable: 10,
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
    const increaseBtn = screen.getByRole('button', { name: /increase tickets/i });

    // Increment from 1 -> 5, then click + again to attempt 6
    for (let i = 0; i < 4; i += 1) {
      await user.click(increaseBtn);
    }
    expect(qtyInput).toHaveValue(5);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(increaseBtn);
    expect(screen.getByRole('dialog')).toHaveTextContent(
      /not more than 5 tickets can be bought at a time/i,
    );
    expect(qtyInput).toHaveValue(5);

    await user.click(screen.getByRole('button', { name: /^ok$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Also verify typing 6 and clicking Book Tickets shows the popup dialog instead of review/API call
    fireEvent.change(qtyInput, { target: { value: '6' } });
    expect(qtyInput).toHaveValue(6);
    await user.click(screen.getByRole('button', { name: /^book tickets$/i }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/not more than 5 tickets can be bought at a time/i);
    expect(dialog).not.toHaveTextContent(/review your booking/i);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /^ok$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(qtyInput).toHaveValue(5);

    fetchSpy.mockRestore();
  });

  it('keeps paused event visible and shows a popup when user tries to book tickets', async () => {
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
              ticketPrice: 25,
              seatsAvailable: 10,
              isPaused: true,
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

    await user.click(screen.getByRole('button', { name: /^book tickets$/i }));

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent(/booking is currently paused for this event/i);
    expect(dialog).not.toHaveTextContent(/review your booking/i);
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /^ok$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fetchSpy.mockRestore();
  });
});
