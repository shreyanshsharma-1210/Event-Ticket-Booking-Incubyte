import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { AdminEventsPage } from '../../src/pages/AdminEventsPage';

function seedAdminSession() {
  localStorage.setItem('eventpulse_token', 'tok-admin');
  localStorage.setItem(
    'eventpulse_user',
    JSON.stringify({ id: 'a1', name: 'Admin', email: 'admin@example.com', role: 'admin' }),
  );
}

describe('Feature 10 — Admin event management', () => {
  it('creates an event, updates an event, adds seats, and handles delete conflict', async () => {
    seedAdminSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      // Initial load
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            events: [
              {
                id: 'e1',
                eventCode: 'CON-1',
                name: 'Existing Event',
                venue: 'Main Hall',
                category: 'concert',
                eventDate: future,
                ticketPrice: 40,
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
            overview: {
              totalEvents: 1,
              upcomingEvents: 1,
              soldOutEvents: 0,
              totalBookings: 0,
              confirmedBookings: 0,
              cancelledBookings: 0,
              totalTicketsBooked: 0,
              confirmedSalesTotal: 0,
              eventBookingCounts: {},
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ bookings: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // Create event
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            event: {
              id: 'e2',
              eventCode: 'CONF-99',
              name: 'New Summit',
              venue: 'Tech Park',
              category: 'conference',
              eventDate: future,
              ticketPrice: 99,
              seatsAvailable: 50,
            },
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Add seats
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            event: {
              id: 'e1',
              eventCode: 'CON-1',
              name: 'Existing Event',
              venue: 'Main Hall',
              category: 'concert',
              eventDate: future,
              ticketPrice: 40,
              seatsAvailable: 35,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Delete conflict (409)
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'EVENT_HAS_BOOKINGS',
              message: 'Cannot delete an event that has existing bookings.',
            },
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Existing Event')).toBeInTheDocument();
    });

    // Create new event
    await user.type(screen.getByLabelText(/event code/i), 'CONF-99');
    await user.type(screen.getByLabelText(/event name/i), 'New Summit');
    await user.type(screen.getByLabelText(/^venue$/i), 'Tech Park');
    await user.selectOptions(screen.getByLabelText(/category/i), 'conference');
    await user.type(screen.getByLabelText(/event date/i), '2026-12-28T10:00');
    await user.type(screen.getByLabelText(/ticket price/i), '99');
    await user.type(screen.getByLabelText(/initial seats/i), '50');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() => {
      expect(screen.getByText('New Summit')).toBeInTheDocument();
    });

    // Add 25 seats to Existing Event
    const addSeatsInputs = screen.getAllByLabelText(/seats to add/i);
    await user.clear(addSeatsInputs[0]);
    await user.type(addSeatsInputs[0], '25');
    await user.click(screen.getAllByRole('button', { name: /add seats/i })[0]);

    await waitFor(() => {
      expect(screen.getByText(/35 seats/i)).toBeInTheDocument();
    });

    // Delete with confirmation -> 409 conflict surfaced
    await user.click(screen.getAllByRole('button', { name: /^delete$/i })[0]);
    await user.click(screen.getByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/existing bookings/i);
    });

    fetchSpy.mockRestore();
  });

  it('edits an event via PUT, rejects invalid add-seats input, and handles duplicate eventCode', async () => {
    seedAdminSession();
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
                name: 'Existing Event',
                venue: 'Main Hall',
                category: 'concert',
                eventDate: future,
                ticketPrice: 40,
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
            overview: {
              totalEvents: 1,
              upcomingEvents: 1,
              soldOutEvents: 0,
              totalBookings: 0,
              confirmedBookings: 0,
              cancelledBookings: 0,
              totalTicketsBooked: 0,
              confirmedSalesTotal: 0,
              eventBookingCounts: {},
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ bookings: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            event: {
              id: 'e1',
              eventCode: 'CON-1',
              name: 'Updated Event',
              venue: 'New Hall',
              category: 'concert',
              eventDate: future,
              ticketPrice: 55,
              seatsAvailable: 10,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            error: {
              code: 'DUPLICATE_EVENT_CODE',
              message: 'An event with this event code already exists.',
            },
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Existing Event')).toBeInTheDocument();
    });

    // Invalid add-seats input (0) must show validation alert
    const addSeatsInput = screen.getByLabelText(/seats to add/i);
    await user.clear(addSeatsInput);
    await user.type(addSeatsInput, '0');
    await user.click(screen.getByRole('button', { name: /add seats/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/at least 1 seat/i);

    // Edit and Save Changes -> PUT /api/events/e1
    await user.click(screen.getByRole('button', { name: /^edit$/i }));
    const editName = screen.getByLabelText(/edit event name/i);
    await user.clear(editName);
    await user.type(editName, 'Updated Event');
    await user.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(screen.getByText('Updated Event')).toBeInTheDocument();
    });

    // Duplicate eventCode error on create
    await user.type(screen.getByLabelText(/event code/i), 'CON-1');
    await user.type(screen.getByLabelText(/event name/i), 'Dup Event');
    await user.type(screen.getByLabelText(/^venue$/i), 'Hall');
    await user.type(screen.getByLabelText(/event date/i), '2026-12-28T10:00');
    await user.type(screen.getByLabelText(/ticket price/i), '20');
    await user.type(screen.getByLabelText(/initial seats/i), '10');
    await user.click(screen.getByRole('button', { name: /create event/i }));

    await waitFor(() => {
      expect(screen.getByText(/already exists/i)).toBeInTheDocument();
    });

    fetchSpy.mockRestore();
  });

  it('shows Pause button alongside Edit and Delete and toggles event pause state', async () => {
    seedAdminSession();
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
                name: 'Existing Event',
                venue: 'Main Hall',
                category: 'concert',
                eventDate: future,
                ticketPrice: 40,
                seatsAvailable: 10,
                isPaused: false,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            overview: {
              totalEvents: 1,
              upcomingEvents: 1,
              soldOutEvents: 0,
              totalBookings: 0,
              confirmedBookings: 0,
              cancelledBookings: 0,
              totalTicketsBooked: 0,
              confirmedSalesTotal: 0,
              eventBookingCounts: {},
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ bookings: [] }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // Pause event
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            event: {
              id: 'e1',
              eventCode: 'CON-1',
              name: 'Existing Event',
              venue: 'Main Hall',
              category: 'concert',
              eventDate: future,
              ticketPrice: 40,
              seatsAvailable: 10,
              isPaused: true,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Resume event
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            event: {
              id: 'e1',
              eventCode: 'CON-1',
              name: 'Existing Event',
              venue: 'Main Hall',
              category: 'concert',
              eventDate: future,
              ticketPrice: 40,
              seatsAvailable: 10,
              isPaused: false,
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    render(
      <MemoryRouter>
        <AuthProvider>
          <AdminEventsPage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Existing Event')).toBeInTheDocument();
    });

    const pauseBtn = screen.getByRole('button', { name: /^pause$/i });
    expect(pauseBtn).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^edit$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();

    await user.click(pauseBtn);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^resume$/i })).toBeInTheDocument();
    });
    expect(screen.getByText(/^paused$/i, { selector: 'span' })).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringMatching(/\/events\/e1\/pause$/),
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ isPaused: true }),
      }),
    );

    await user.click(screen.getByRole('button', { name: /^resume$/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^pause$/i })).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringMatching(/\/events\/e1\/pause$/),
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ isPaused: false }),
      }),
    );

    fetchSpy.mockRestore();
  });
});
