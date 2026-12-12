import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { DigitalTicketModal } from '../../src/components/bookings/DigitalTicketModal';

function seedSession() {
  localStorage.setItem('eventpulse_token', 'tok-user');
  localStorage.setItem(
    'eventpulse_user',
    JSON.stringify({ id: 'u1', name: 'Aarav Mehta', email: 'aarav@example.com', role: 'user' }),
  );
}

describe('DigitalTicketModal — Minimal Luxury Admission Pass', () => {
  it('renders only the pass and bottom Close button without redundant booking summary', async () => {
    seedSession();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();
    const secretToken = 'ep1.b1000000.1.secretmacvalue123';

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          booking: {
            id: 'b1000000-0000-0000-0000-000000000001',
            userId: 'u1',
            eventId: 'e1',
            tickets: 1,
            unitPriceAtBooking: 1499,
            totalPrice: 1499,
            status: 'confirmed',
            bookedAt: new Date().toISOString(),
            cancelledAt: null,
            event: {
              eventCode: 'ARI-IND',
              name: 'Arijit Acoustic Night',
              venue: 'Brilliant Convention Centre, Indore',
              category: 'music',
              eventDate: future,
            },
          },
          tickets: [
            {
              ticketNumber: 'EP-B1000000-01',
              ticketIndex: 1,
              status: 'valid',
              qrToken: secretToken,
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const onClose = vi.fn();
    render(
      <AuthProvider>
        <DigitalTicketModal
          bookingId="b1000000-0000-0000-0000-000000000001"
          open
          onClose={onClose}
        />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('EP-B1000000-01')).toBeInTheDocument();
    });

    // Event name appears ONLY inside the pass (once), no duplicated summary panels
    expect(screen.getAllByText('Arijit Acoustic Night')).toHaveLength(1);
    expect(screen.queryByText(/booking reference/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/total amount/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/₹1,499\.00/)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /close dialog/i })).not.toBeInTheDocument();

    // Essential pass details preserved
    expect(screen.getByText('Evenue')).toBeInTheDocument();
    expect(screen.getByText('ARI-IND')).toBeInTheDocument();
    expect(screen.getByText('Pass 1 of 1')).toBeInTheDocument();
    expect(screen.getByText('Aarav Mehta')).toBeInTheDocument();
    expect(screen.getByAltText('QR code for ticket EP-B1000000-01')).toBeInTheDocument();
    expect(screen.queryByText(secretToken)).not.toBeInTheDocument();

    // Single bottom Close button + Escape dismissal
    const user = userEvent.setup();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: /^close$/i }));
    expect(onClose).toHaveBeenCalledTimes(2);

    fetchSpy.mockRestore();
  });

  it('renders 2-ticket booking passes with distinct sequence numbers', async () => {
    seedSession();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          booking: {
            id: 'b2',
            userId: 'u1',
            eventId: 'e1',
            tickets: 2,
            unitPriceAtBooking: 500,
            totalPrice: 1000,
            status: 'confirmed',
            bookedAt: new Date().toISOString(),
            cancelledAt: null,
            event: {
              eventCode: 'CON-2',
              name: 'Symphony Duo',
              venue: 'Mumbai Opera',
              category: 'music',
              eventDate: future,
            },
          },
          tickets: [
            {
              ticketNumber: 'EP-B2000000-01',
              ticketIndex: 1,
              status: 'valid',
              qrToken: 'ep1.b2.1.a',
            },
            {
              ticketNumber: 'EP-B2000000-02',
              ticketIndex: 2,
              status: 'valid',
              qrToken: 'ep1.b2.2.b',
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <AuthProvider>
        <DigitalTicketModal bookingId="b2" open onClose={vi.fn()} />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByText('Pass 1 of 2')).toBeInTheDocument();
      expect(screen.getByText('Pass 2 of 2')).toBeInTheDocument();
    });
    expect(screen.getAllByAltText(/QR code for ticket/i)).toHaveLength(2);
    fetchSpy.mockRestore();
  });

  it('shows cancelled message and exposes zero QR codes for a cancelled booking', async () => {
    seedSession();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          booking: {
            id: 'b3',
            userId: 'u1',
            eventId: 'e1',
            tickets: 2,
            unitPriceAtBooking: 500,
            totalPrice: 1000,
            status: 'cancelled',
            bookedAt: new Date().toISOString(),
            cancelledAt: new Date().toISOString(),
            event: {
              eventCode: 'CAN-3',
              name: 'Cancelled Jazz',
              venue: 'Delhi Stage',
              category: 'music',
              eventDate: future,
            },
          },
          tickets: [
            { ticketNumber: 'EP-B3000000-01', ticketIndex: 1, status: 'cancelled', qrToken: null },
            { ticketNumber: 'EP-B3000000-02', ticketIndex: 2, status: 'cancelled', qrToken: null },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <AuthProvider>
        <DigitalTicketModal bookingId="b3" open onClose={vi.fn()} />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/cancelled/i);
    });
    expect(screen.queryByAltText(/QR code for ticket/i)).not.toBeInTheDocument();
    fetchSpy.mockRestore();
  });
});
