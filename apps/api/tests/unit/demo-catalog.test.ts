import { describe, expect, it } from 'vitest';
import {
  computeFutureEventDate,
  DEMO_EVENT_CODE_PREFIX,
  DEMO_EVENTS_CATALOG,
} from '../../src/scripts/demo-events-catalog.js';

describe('Demo events catalog invariants', () => {
  it('contains 14 deterministic upcoming events with unique DEMO-2026-* codes and inventory tiers', () => {
    expect(DEMO_EVENTS_CATALOG.length).toBe(14);
    const codes = new Set(DEMO_EVENTS_CATALOG.map((e) => e.eventCode));
    expect(codes.size).toBe(14);
    expect(DEMO_EVENTS_CATALOG.every((e) => e.eventCode.startsWith(DEMO_EVENT_CODE_PREFIX))).toBe(
      true,
    );

    const seats = DEMO_EVENTS_CATALOG.map((e) => e.seatsAvailable);
    expect(seats).toContain(0);
    expect(seats).toContain(2);
    expect(seats).toContain(5);
    expect(seats.some((s) => s >= 10 && s <= 20)).toBe(true);
    expect(seats.some((s) => s >= 60)).toBe(true);

    const now = new Date();
    for (const item of DEMO_EVENTS_CATALOG) {
      const dt = Date.parse(computeFutureEventDate(item.daysAhead, item.utcHour, now));
      expect(dt).toBeGreaterThan(now.getTime());
    }
  });
});
