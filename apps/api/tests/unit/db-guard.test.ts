import { describe, expect, it } from 'vitest';
import { assertTestDatabaseConfig, assertTestDatabaseUrl } from '../../src/db/test-guard.js';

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

  it('rejects non-test databases when no isolated test schema is used', () => {
    expect(() =>
      assertTestDatabaseUrl('postgresql://postgres:secret@localhost:5432/event_booking_dev'),
    ).toThrow(/test database/i);
    expect(() =>
      assertTestDatabaseUrl('postgresql://postgres:secret@localhost:5432/postgres'),
    ).toThrow(/test database/i);
  });
});

describe('assertTestDatabaseConfig', () => {
  it('accepts a shared database like postgres when an isolated _test schema is provided', () => {
    const result = assertTestDatabaseConfig(
      'postgresql://postgres.ref:secret@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres',
      'integration_test',
    );
    expect(result.schema).toBe('integration_test');
  });

  it('rejects public or system schemas on a non-test database', () => {
    expect(() =>
      assertTestDatabaseConfig(
        'postgresql://postgres.ref:secret@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres',
        'public',
      ),
    ).toThrow(/isolated test schema/i);

    expect(() =>
      assertTestDatabaseConfig(
        'postgresql://postgres.ref:secret@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres',
        'auth',
      ),
    ).toThrow(/isolated test schema/i);
  });

  it('rejects invalid schema identifiers to prevent SQL injection', () => {
    expect(() =>
      assertTestDatabaseConfig(
        'postgresql://postgres.ref:secret@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres',
        'integration_test; DROP SCHEMA public',
      ),
    ).toThrow(/valid/i);
  });
});
