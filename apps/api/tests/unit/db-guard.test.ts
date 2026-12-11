import { describe, expect, it } from 'vitest';
import { assertTestDatabaseUrl } from '../../src/db/test-guard.js';

describe('assertTestDatabaseUrl', () => {
  it('accepts a PostgreSQL URL whose database name ends with _test', () => {
    expect(() =>
      assertTestDatabaseUrl('postgresql://postgres:secret@localhost:5432/event_booking_test'),
    ).not.toThrow();
  });

  it('rejects missing or empty database URLs', () => {
    expect(() => assertTestDatabaseUrl(undefined)).toThrow(/DATABASE_URL_TEST/i);
    expect(() => assertTestDatabaseUrl('')).toThrow(/DATABASE_URL_TEST/i);
  });

  it('rejects non-test databases such as development or production', () => {
    expect(() =>
      assertTestDatabaseUrl('postgresql://postgres:secret@localhost:5432/event_booking_dev'),
    ).toThrow(/test database/i);
    expect(() =>
      assertTestDatabaseUrl('postgresql://postgres:secret@localhost:5432/postgres'),
    ).toThrow(/test database/i);
  });
});
