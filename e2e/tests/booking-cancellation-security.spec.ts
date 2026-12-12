import { expect, test } from '@playwright/test';
import { resetE2eDatabase, seedE2eAdmin, withE2eDb } from '../helpers/e2e-db.js';

const API_URL = 'http://localhost:4001/api';

test.describe('E2E — Booking, Cancellation, Admin, Cross-User Security & Concurrency', () => {
  test.beforeEach(async () => {
    await resetE2eDatabase();
    await seedE2eAdmin('admin@eventpulse.test', 'AdminPassword123!');
  });

  test('executes complete admin CRUD + add-seats and rejects non-admin access on UI and API', async ({
    page,
    request,
  }) => {
    // Admin logs in
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('admin@eventpulse.test');
    await page.getByLabel(/password/i).fill('AdminPassword123!');
    await page.getByRole('button', { name: /sign in/i }).click();

    await page.getByRole('link', { name: /^admin$/i }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // Create event
    await page.getByLabel(/event code/i).fill('E2E-101');
    await page.getByLabel(/event name/i).fill('Playwright Summit');
    await page.getByLabel(/^venue$/i).fill('Tech Arena');
    await page.getByLabel(/category/i).selectOption('conference');
    await page.getByLabel(/event date/i).fill('2026-12-28T10:00');
    await page.getByLabel(/ticket price/i).fill('50');
    await page.getByLabel(/initial seats/i).fill('10');
    await page.getByRole('button', { name: /create event/i }).click();

    await expect(page.getByRole('heading', { name: 'Playwright Summit' })).toBeVisible();

    // Add 15 seats -> 25 seats
    await page.getByLabel(/seats to add/i).fill('15');
    await page.getByRole('button', { name: /add seats/i }).click();
    await expect(page.getByText(/25 seats/i)).toBeVisible();

    // Edit event
    await page.getByRole('button', { name: /^edit$/i }).click();
    await page.getByLabel(/edit event name/i).fill('Playwright Summit Updated');
    await page.getByRole('button', { name: /save changes/i }).click();
    await expect(page.getByRole('heading', { name: 'Playwright Summit Updated' })).toBeVisible();

    // Delete unbooked event
    await page.getByRole('button', { name: /^delete$/i }).click();
    await page.getByRole('button', { name: /confirm delete/i }).click();
    await expect(
      page.getByRole('heading', { name: 'Playwright Summit Updated' }),
    ).not.toBeVisible();

    // Sign out, register normal user, verify UI & backend reject admin access
    await page.getByRole('button', { name: /sign out/i }).click();
    await request.post(`${API_URL}/auth/register`, {
      data: { name: 'Normal User', email: 'normal@eventpulse.test', password: 'UserP@ss12!' },
    });
    const loginRes = await request.post(`${API_URL}/auth/login`, {
      data: { email: 'normal@eventpulse.test', password: 'UserP@ss12!' },
    });
    const { token } = (await loginRes.json()) as { token: string };

    // Bypass frontend -> backend returns 403
    const directAdminCall = await request.post(`${API_URL}/events`, {
      headers: { Authorization: `Bearer ${token}` },
      data: {
        eventCode: 'BYPASS-1',
        name: 'Bypass',
        venue: 'V',
        category: 'concert',
        eventDate: '2026-12-29T10:00:00.000Z',
        ticketPrice: 10,
        seatsAvailable: 10,
      },
    });
    expect(directAdminCall.status()).toBe(403);

    await page.goto('/login');
    await page.getByLabel(/email/i).fill('normal@eventpulse.test');
    await page.getByLabel(/password/i).fill('UserP@ss12!');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.goto('/admin');
    await expect(page.getByRole('alert')).toContainText(/administrator/i);
  });

  test('executes full booking, My Bookings, cancellation, seat restoration, and cross-user isolation', async ({
    page,
    request,
  }) => {
    const future = new Date(Date.now() + 7 * 86_400_000).toISOString();
    let eventId = '';
    await withE2eDb(async (pool) => {
      const res = await pool.query<{ id: string }>(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ('E2E-BOOK', 'Live Jazz Night', 'City Hall', 'concert', $1, 19.99, 10)
         RETURNING id`,
        [future],
      );
      eventId = res.rows[0]!.id;
    });

    // Register User 1 & User 2
    await request.post(`${API_URL}/auth/register`, {
      data: { name: 'User One', email: 'u1@eventpulse.test', password: 'UserP@ss12!' },
    });
    await request.post(`${API_URL}/auth/register`, {
      data: { name: 'User Two', email: 'u2@eventpulse.test', password: 'UserP@ss12!' },
    });
    const u2Login = await request.post(`${API_URL}/auth/login`, {
      data: { email: 'u2@eventpulse.test', password: 'UserP@ss12!' },
    });
    const u2Token = ((await u2Login.json()) as { token: string }).token;

    // User 1 logs in via UI
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('u1@eventpulse.test');
    await page.getByLabel(/password/i).fill('UserP@ss12!');
    await page.getByRole('button', { name: /sign in/i }).click();

    await page.getByRole('link', { name: /book live jazz night/i }).click();
    await expect(page).toHaveURL(new RegExp(`/events/${eventId}$`));

    await page.getByRole('button', { name: /increase tickets/i }).click();
    await page.getByRole('button', { name: /increase tickets/i }).click();
    await expect(page.getByTestId('booking-total')).toHaveText('₹59.97');

    await page.getByRole('button', { name: /^book tickets$/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: /confirm booking/i }).click();
    await expect(page.getByRole('heading', { name: 'Booking Confirmed' })).toBeVisible({
      timeout: 10000,
    });
    await page.getByRole('button', { name: /^done$/i }).click();
    await expect(page.getByText(/7 seats currently available/i)).toBeVisible();

    // Verify DB seats decreased to 7 & grab booking ID
    let bookingId = '';
    await withE2eDb(async (pool) => {
      const ev = await pool.query<{ seats_available: number }>(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(ev.rows[0]?.seats_available).toBe(7);
      const bk = await pool.query<{ id: string }>('SELECT id FROM bookings WHERE event_id = $1', [
        eventId,
      ]);
      bookingId = bk.rows[0]!.id;
    });

    // Cross-user security: User 2 cannot cancel User 1's booking via API (403)
    const crossCancel = await request.post(`${API_URL}/bookings/${bookingId}/cancel`, {
      headers: { Authorization: `Bearer ${u2Token}` },
    });
    expect(crossCancel.status()).toBe(403);

    // User 1 views My Bookings, opens View Ticket QR modal, and cancels
    await page.getByRole('link', { name: 'My Bookings', exact: true }).first().click();
    await expect(page.getByText('Live Jazz Night')).toBeVisible();
    await expect(page.getByText(/₹59\.97/)).toBeVisible();
    await page.getByRole('button', { name: /view ticket/i }).click();
    await expect(page.getByRole('dialog')).toContainText('Live Jazz Night');
    await expect(page.getByAltText(/QR code for ticket/i)).toHaveCount(3);
    await page.getByRole('button', { name: /^close$/i }).click();

    await page.getByRole('button', { name: /cancel booking/i }).click();
    await expect(page.getByRole('status')).toContainText('Booking cancelled.');
    await expect(page.getByText(/^cancelled$/i).first()).toBeVisible();

    // Verify DB seats restored to 10
    await withE2eDb(async (pool) => {
      const ev = await pool.query<{ seats_available: number }>(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(ev.rows[0]?.seats_available).toBe(10);
    });
  });

  test('prevents overselling when two browser users race for the final single seat', async ({
    browser,
    request,
  }) => {
    test.setTimeout(90_000);
    const future = new Date(Date.now() + 7 * 86_400_000).toISOString();
    let eventId = '';
    await withE2eDb(async (pool) => {
      const res = await pool.query<{ id: string }>(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ('E2E-RACE', 'Final Seat Show', 'Small Club', 'concert', $1, 30.00, 1)
         RETURNING id`,
        [future],
      );
      eventId = res.rows[0]!.id;
    });

    await request.post(`${API_URL}/auth/register`, {
      data: { name: 'Racer 1', email: 'r1@eventpulse.test', password: 'UserP@ss12!' },
    });
    await request.post(`${API_URL}/auth/register`, {
      data: { name: 'Racer 2', email: 'r2@eventpulse.test', password: 'UserP@ss12!' },
    });

    const ctx1 = await browser.newContext();
    const ctx2 = await browser.newContext();
    const p1 = await ctx1.newPage();
    const p2 = await ctx2.newPage();

    for (const [page, email] of [
      [p1, 'r1@eventpulse.test'],
      [p2, 'r2@eventpulse.test'],
    ] as const) {
      await page.goto('/login');
      await page.getByLabel(/email/i).fill(email);
      await page.getByLabel(/password/i).fill('UserP@ss12!');
      await page.getByRole('button', { name: /sign in/i }).click();
      await expect(page).toHaveURL(/\/$/);
      await page.goto(`/events/${eventId}`);
      await expect(page.getByRole('heading', { name: 'Final Seat Show' })).toBeVisible();
    }

    await p1.getByRole('button', { name: /^book tickets$/i }).click();
    await p2.getByRole('button', { name: /^book tickets$/i }).click();

    await Promise.all([
      p1.getByRole('button', { name: /confirm booking/i }).click(),
      p2.getByRole('button', { name: /confirm booking/i }).click(),
    ]);

    await Promise.all([
      p1
        .locator('[role="alert"], [role="dialog"]:has-text("Booking Confirmed")')
        .first()
        .waitFor({ state: 'visible' }),
      p2
        .locator('[role="alert"], [role="dialog"]:has-text("Booking Confirmed")')
        .first()
        .waitFor({ state: 'visible' }),
    ]);

    const p1Confirmed = await p1
      .getByRole('heading', { name: 'Booking Confirmed' })
      .isVisible()
      .catch(() => false);
    const p2Confirmed = await p2
      .getByRole('heading', { name: 'Booking Confirmed' })
      .isVisible()
      .catch(() => false);
    expect(Number(p1Confirmed) + Number(p2Confirmed)).toBe(1);

    await withE2eDb(async (pool) => {
      const ev = await pool.query<{ seats_available: number }>(
        'SELECT seats_available FROM events WHERE id = $1',
        [eventId],
      );
      expect(ev.rows[0]?.seats_available).toBe(0);
      const bk = await pool.query<{ count: string }>(
        "SELECT COUNT(*)::text AS count FROM bookings WHERE event_id = $1 AND status = 'confirmed'",
        [eventId],
      );
      expect(bk.rows[0]?.count).toBe('1');
    });

    await ctx1.close();
    await ctx2.close();
  });
});
