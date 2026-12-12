const RESERVED_SCHEMAS = new Set([
  'public',
  'auth',
  'storage',
  'realtime',
  'vault',
  'extensions',
  'graphql',
  'graphql_public',
  'pg_catalog',
  'information_schema',
]);

const VALID_SCHEMA_NAME = /^[a-z][a-z0-9_]*$/;

export interface VerifiedTestDbConfig {
  connectionString: string;
  schema: string;
}

/**
 * Ensures destructive test database operations (migrations/truncation) can only
 * target either an explicitly named test database (*_test) or a non-public,
 * isolated *_test / test_* schema.
 */
export function assertTestDatabaseConfig(
  connectionString: string | undefined,
  testSchema?: string,
): VerifiedTestDbConfig {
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

  const normalizedDb = dbName.toLowerCase();
  const isDedicatedTestDb =
    Boolean(normalizedDb) && (normalizedDb.endsWith('_test') || normalizedDb === 'test');

  if (testSchema !== undefined && testSchema.trim() !== '') {
    const trimmedSchema = testSchema.trim();
    if (!VALID_SCHEMA_NAME.test(trimmedSchema)) {
      throw new Error(
        `DATABASE_TEST_SCHEMA "${trimmedSchema}" is not a valid lowercase PostgreSQL schema identifier.`,
      );
    }

    if (
      RESERVED_SCHEMAS.has(trimmedSchema) ||
      (!trimmedSchema.endsWith('_test') && !trimmedSchema.startsWith('test_'))
    ) {
      throw new Error(
        `Refusing to run destructive tests in schema "${trimmedSchema}". Provide an isolated test schema ending with "_test" or starting with "test_".`,
      );
    }

    return { connectionString, schema: trimmedSchema };
  }

  if (!isDedicatedTestDb) {
    throw new Error(
      `Refusing to run test operations against non-test database "${dbName}" without an isolated test schema. Use a "*_test" database or set DATABASE_TEST_SCHEMA to an isolated "*_test" schema.`,
    );
  }

  return { connectionString, schema: 'public' };
}

export function assertTestDatabaseUrl(connectionString: string | undefined): string {
  return assertTestDatabaseConfig(connectionString).connectionString;
}
