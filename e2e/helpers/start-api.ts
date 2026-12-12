import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { createApp } from '../../apps/api/src/app.js';
import { createDbPool } from '../../apps/api/src/db/pool.js';
import { assertTestDatabaseConfig } from '../../apps/api/src/db/test-guard.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const { connectionString, schema } = assertTestDatabaseConfig(
  process.env.DATABASE_URL_TEST,
  process.env.DATABASE_TEST_SCHEMA,
);

process.env.JWT_SECRET = process.env.JWT_SECRET || 'e2e_test_jwt_secret_key_for_playwright';
process.env.CORS_ORIGIN = process.env.E2E_WEB_ORIGIN || 'http://localhost:5174';

const pool = createDbPool(connectionString, { schema });
const app = createApp(pool);
const port = Number(process.env.E2E_API_PORT || 4001);

app.get('/api/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

app.listen(port, () => {
  console.log(`E2E API server listening on port ${port} (schema: ${schema})`);
});
