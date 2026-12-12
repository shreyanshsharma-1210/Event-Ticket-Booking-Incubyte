import path from 'node:path';
import { expect, test } from '@playwright/test';
import { resetE2eDatabase, seedE2eAdmin, withE2eDb } from '../helpers/e2e-db.js';

const SCREENSHOTS_DIR = path.resolve(process.cwd(), '../screenshots');

test.describe('E2E — Responsive & Visual QA (Mobile, Tablet, Desktop)', () => {
  test.beforeEach(async () => {
    await resetE2eDatabase();
    await seedE2eAdmin('admin@eventpulse.test', 'AdminPassword123!');
  });

  test('verifies zero horizontal overflow, mobile drawer, and captures screenshots across 3 viewports', async ({
    page,
  }) => {
    const future = new Date(Date.now() + 5 * 86_400_000).toISOString();
    let eventId = '';
    await withE2eDb(async (pool) => {
      const res = await pool.query<{ id: string }>(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ('QA-1', 'Neon Nights Festival', 'Bengaluru Dome', 'concert', $1, 49.99, 40)
         RETURNING id`,
        [future],
      );
      eventId = res.rows[0]!.id;
    });

    // Desktop (1440x900)
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('admin@eventpulse.test');
    await page.getByLabel(/password/i).fill('AdminPassword123!');
    await page.getByRole('button', { name: /sign in/i }).click();
    await expect(page.getByRole('heading', { name: 'Neon Nights Festival' }).first()).toBeVisible();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(desktopOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'desktop-events.png'),
      fullPage: true,
    });

    // Tablet (768x1024) on Event Details
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(`/events/${eventId}`);
    await expect(page.getByRole('heading', { name: 'Neon Nights Festival' }).first()).toBeVisible();
    const tabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(tabletOverflow).toBe(false);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'tablet-event-detail.png'),
      fullPage: true,
    });

    // Mobile (375x812) with mobile drawer interaction
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Neon Nights Festival' }).first()).toBeVisible();
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(mobileOverflow).toBe(false);
    await page.getByRole('button', { name: /open navigation menu/i }).click();
    await expect(page.getByRole('navigation', { name: /mobile navigation/i })).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'mobile-events.png'),
      fullPage: true,
    });

    // Desktop Admin & My Bookings screenshots
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: /admin event management/i })).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'desktop-admin.png'),
      fullPage: true,
    });

    await page.goto('/bookings');
    await expect(page.getByRole('heading', { name: /my bookings/i })).toBeVisible();
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, 'desktop-my-bookings.png'),
      fullPage: true,
    });
  });
});
