import { expect, test } from '@playwright/test';
import { resetE2eDatabase, seedE2eAdmin, withE2eDb } from '../helpers/e2e-db.js';

test.describe('E2E — Authentication & Event Discovery / Search', () => {
  test.beforeEach(async () => {
    await resetE2eDatabase();
    await seedE2eAdmin();
  });

  test('validates registration, rejects duplicate email, logs in, restores session on reload, and logs out', async ({
    page,
  }) => {
    // Unauthenticated redirect to /login
    await page.goto('/bookings');
    await expect(page).toHaveURL(/\/login$/);

    // Register validation error
    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('Alice Tester');
    await page.getByLabel(/email/i).fill('alice@eventpulse.test');
    await page.getByLabel(/^password$/i).fill('short');
    await page.getByLabel(/^confirm password$/i).fill('short');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page.getByRole('alert')).toContainText(/between 8 and 12 characters/i);

    // Valid registration
    await page.getByLabel(/^password$/i).fill('StrongP@ss12');
    await page.getByLabel(/^confirm password$/i).fill('StrongP@ss12');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page.getByRole('status')).toContainText(/account created/i);

    // Duplicate email rejected
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page.getByRole('alert')).toContainText(/already exists/i);

    // Invalid login credentials
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('alice@eventpulse.test');
    await page.getByLabel(/password/i).fill('WrongPassword123!');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page.getByRole('alert')).toContainText(/invalid email or password/i);

    // Successful login + session restoration on reload
    await page.getByLabel(/password/i).fill('StrongP@ss12');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: /sign out/i })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('button', { name: /sign out/i })).toBeVisible();

    // Logout
    await page.getByRole('button', { name: /sign out/i }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('loads upcoming events from PostgreSQL and filters by name, venue, category, date, and price', async ({
    page,
  }) => {
    const d5 = new Date(Date.now() + 5 * 86_400_000).toISOString();
    const d15 = new Date(Date.now() + 15 * 86_400_000).toISOString();
    const past = new Date(Date.now() - 2 * 86_400_000).toISOString();

    await withE2eDb(async (pool) => {
      await pool.query(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES
           ('CON-1', 'Neon Rock Live', 'Bengaluru Dome', 'concert', $1, 45.00, 30),
           ('CONF-1', 'Cloud Summit', 'Mumbai Center', 'conference', $2, 120.00, 50),
           ('PAST-1', 'Old Show', 'Delhi Hall', 'concert', $3, 20.00, 10)`,
        [d5, d15, past],
      );
    });

    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('Bob Explorer');
    await page.getByLabel(/email/i).fill('bob@eventpulse.test');
    await page.getByLabel(/^password$/i).fill('StrongP@ss12');
    await page.getByLabel(/^confirm password$/i).fill('StrongP@ss12');
    await page.getByRole('button', { name: /create account/i }).click();
    await expect(page.getByRole('status')).toBeVisible();

    await page.goto('/login');
    await page.getByLabel(/email/i).fill('bob@eventpulse.test');
    await page.getByLabel(/password/i).fill('StrongP@ss12');
    await page.getByRole('button', { name: /sign in/i }).click();

    // Upcoming events only on Explore directory (PAST-1 excluded)
    await page.getByRole('link', { name: /^explore$/i }).click();
    await expect(page).toHaveURL(/\/explore/);
    await expect(page.getByRole('heading', { name: 'Neon Rock Live' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cloud Summit' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Old Show' })).not.toBeVisible();

    // Combined filter on dedicated Explore page: concert + venue + price
    await page.getByLabel(/category/i).fill('concert');
    await page.getByLabel(/search by name/i).fill('Neon');
    await page.getByLabel(/^venue$/i).fill('Bengaluru');
    await page.getByLabel(/min price/i).fill('40');
    await page.getByLabel(/max price/i).fill('60');
    await page.getByRole('button', { name: /apply filters/i }).click();

    await expect(page.getByRole('heading', { name: 'Neon Rock Live' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cloud Summit' })).not.toBeVisible();

    // Empty search result
    await page.getByLabel(/search by name/i).fill('NonExistentEventXYZ');
    await page.getByRole('button', { name: /apply filters/i }).click();
    await expect(page.getByText(/no upcoming events found/i)).toBeVisible();

    // Reset filters
    await page.getByRole('button', { name: /reset filters/i }).click();
    await expect(page.getByRole('heading', { name: 'Cloud Summit' })).toBeVisible();
  });
});
