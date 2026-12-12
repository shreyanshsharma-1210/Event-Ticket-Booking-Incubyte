import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../../src/contexts/AuthContext';
import { ExplorePage } from '../../src/pages/ExplorePage';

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
          <ExplorePage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Neon Symphony' })).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/search by name/i), 'Jazz');
    await user.type(screen.getByLabelText(/venue/i), 'Delhi');
    await user.type(screen.getByLabelText(/category/i), 'concert');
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

  it('validates min/max price inline, disables Apply Filters when invalid, and recovers on fix or reset', async () => {
    seedSession();
    const user = userEvent.setup();
    const future = new Date(Date.now() + 86_400_000 * 5).toISOString();

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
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
                ticketPrice: 250,
                seatsAvailable: 25,
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    render(
      <MemoryRouter>
        <AuthProvider>
          <ExplorePage />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Neon Symphony' })).toBeInTheDocument();
    });

    const minInput = screen.getByLabelText(/min price/i);
    const maxInput = screen.getByLabelText(/max price/i);
    const applyBtn = screen.getByRole('button', { name: /apply filters/i });

    // Min (300) > Max (100)
    await user.type(minInput, '300');
    await user.type(maxInput, '100');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Minimum price cannot be greater than maximum price.',
    );
    expect(minInput).toHaveAttribute('aria-invalid', 'true');
    expect(maxInput).toHaveAttribute('aria-invalid', 'true');
    expect(applyBtn).toBeDisabled();
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // Fix Max to 300 (equal -> valid)
    await user.clear(maxInput);
    await user.type(maxInput, '300');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(applyBtn).toBeEnabled();

    // Negative min -> invalid
    await user.clear(minInput);
    await user.type(minInput, '-10');
    expect(screen.getByRole('alert')).toHaveTextContent('Minimum price cannot be negative.');
    expect(applyBtn).toBeDisabled();

    // Reset clears error & re-enables Apply Filters
    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(applyBtn).toBeEnabled();

    fetchSpy.mockRestore();
  });
});
