import type { Pool } from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';
import { signAuthToken } from '../../src/modules/auth/jwt.js';
import { provisionAdmin } from '../../src/modules/auth/admin-seed.js';
import { setupTestDb, teardownTestDb, truncateTestTables } from '../helpers/db.js';

describe('Auth & RBAC integration', () => {
  let pool: Pool;
  let app: ReturnType<typeof createApp>;

  beforeAll(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key_for_integration';
    const setup = await setupTestDb();
    pool = setup.pool;
    app = createApp(pool);
  });

  beforeEach(async () => {
    await truncateTestTables(pool);
  });

  afterAll(async () => {
    await teardownTestDb(pool);
  });

  it('registers a user, hashes password in DB, normalizes email, and never exposes password_hash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'Jane.Doe@Example.COM',
      password: 'StrongPassword123!',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      name: 'Jane Doe',
      email: 'jane.doe@example.com',
      role: 'user',
    });
    expect(res.body.user.id).toBeDefined();
    expect(res.body.user.password_hash).toBeUndefined();
    expect(res.body.user.password).toBeUndefined();

    const dbRow = await pool.query<{ password_hash: string; role: string }>(
      'SELECT password_hash, role FROM users WHERE email = $1',
      ['jane.doe@example.com'],
    );
    expect(dbRow.rows[0]?.role).toBe('user');
    expect(dbRow.rows[0]?.password_hash).not.toBe('StrongPassword123!');
    expect(dbRow.rows[0]?.password_hash.startsWith('$2')).toBe(true);
  });

  it('rejects duplicate email registration (case-insensitive) and invalid payloads', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'StrongPassword123!',
    });

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Jane Two',
      email: 'JANE@EXAMPLE.COM',
      password: 'StrongPassword123!',
    });
    expect(dup.status).toBe(409);

    const invalid = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'not-an-email',
      password: 'short',
    });
    expect(invalid.status).toBe(400);
  });

  it('logs in with valid credentials and rejects invalid credentials generically', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'StrongPassword123!',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'JANE@example.com',
      password: 'StrongPassword123!',
    });
    expect(loginRes.status).toBe(200);
    expect(typeof loginRes.body.token).toBe('string');
    expect(loginRes.body.user.email).toBe('jane@example.com');
    expect(loginRes.body.user.password_hash).toBeUndefined();

    const wrongPw = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'WrongPassword!',
    });
    const unknownEmail = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com',
      password: 'StrongPassword123!',
    });

    expect(wrongPw.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPw.body.error.message).toBe(unknownEmail.body.error.message);
  });

  it('enforces 401 for missing/malformed/expired tokens and 403 for non-admin users', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Normal User',
      email: 'user@example.com',
      password: 'StrongPassword123!',
    });
    const userLogin = await request(app).post('/api/auth/login').send({
      email: 'user@example.com',
      password: 'StrongPassword123!',
    });
    const userToken = userLogin.body.token as string;

    const missingTokenRes = await request(app).get('/api/events');
    expect(missingTokenRes.status).toBe(401);

    const badTokenRes = await request(app)
      .get('/api/events')
      .set('Authorization', 'Bearer invalid.token.value');
    expect(badTokenRes.status).toBe(401);

    const expiredToken = signAuthToken(
      { sub: userLogin.body.user.id, email: 'user@example.com', role: 'user' },
      process.env.JWT_SECRET!,
      '-10s',
    );
    const expiredRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.status).toBe(401);

    const userOnAdminRoute = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send({});
    expect(userOnAdminRoute.status).toBe(403);
  });

  it('provisions an admin idempotently and allows admin access', async () => {
    await provisionAdmin(pool, {
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });
    await provisionAdmin(pool, {
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });

    const countRes = await pool.query<{ count: string }>(
      "SELECT COUNT(*)::text AS count FROM users WHERE email = 'admin@example.com' AND role = 'admin'",
    );
    expect(countRes.rows[0]?.count).toBe('1');

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@example.com',
      password: 'AdminPassword123!',
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('admin');

    const eventsRes = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${adminLogin.body.token}`);
    expect(eventsRes.status).toBe(200);
  });
});
