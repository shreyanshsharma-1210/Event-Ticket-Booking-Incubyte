/**
 * Ensures destructive test database operations (migrations/truncation) can only
 * target an explicitly named test database.
 */
export function assertTestDatabaseUrl(connectionString: string | undefined): string {
  if (!connectionString || !connectionString.trim()) {
    throw new Error('DATABASE_URL_TEST must be configured for database integration tests.');
  }

  let dbName: string;
  try {
    const parsed = new URL(connectionString);
    dbName = parsed.pathname.replace(/^\//, '').trim();
  } catch {
    throw new Error('DATABASE_URL_TEST is not a valid PostgreSQL connection URL.');
  }

  const normalized = dbName.toLowerCase();
  if (!normalized || (!normalized.endsWith('_test') && normalized !== 'test')) {
    throw new Error(
      `Refusing to run test operations against non-test database "${dbName}". Database name must end with "_test" or be "test".`,
    );
  }

  return connectionString;
}
