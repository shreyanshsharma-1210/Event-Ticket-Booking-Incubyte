import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '../../src/modules/auth/password.js';
import { signAuthToken, verifyAuthToken } from '../../src/modules/auth/jwt.js';
import { loginSchema, registerSchema } from '../../src/modules/auth/auth.validation.js';

describe('Auth unit helpers', () => {
  it('hashes passwords securely and verifies matching vs non-matching passwords', async () => {
    const plain = 'StrongPass123!';
    const hash = await hashPassword(plain);

    expect(hash).not.toBe(plain);
    expect(hash.startsWith('$2')).toBe(true);
    await expect(verifyPassword(plain, hash)).resolves.toBe(true);
    await expect(verifyPassword('WrongPass123!', hash)).resolves.toBe(false);
  });

  it('signs and verifies JWTs and rejects invalid or expired tokens', () => {
    const secret = 'unit_test_jwt_secret_at_least_32_chars';
    const token = signAuthToken(
      { sub: 'user-1', email: 'a@example.com', role: 'user' },
      secret,
      '1h',
    );
    const decoded = verifyAuthToken(token, secret);
    expect(decoded.sub).toBe('user-1');
    expect(decoded.email).toBe('a@example.com');
    expect(decoded.role).toBe('user');

    expect(() => verifyAuthToken('not.a.jwt', secret)).toThrow();

    const expired = signAuthToken(
      { sub: 'user-1', email: 'a@example.com', role: 'user' },
      secret,
      '-1s',
    );
    expect(() => verifyAuthToken(expired, secret)).toThrow();
  });

  it('validates registration and login payloads and normalizes email', () => {
    const parsed = registerSchema.parse({
      name: '  Jane Doe  ',
      email: '  Jane.Doe@Example.COM ',
      password: 'Password123!',
    });
    expect(parsed.name).toBe('Jane Doe');
    expect(parsed.email).toBe('jane.doe@example.com');

    expect(() =>
      registerSchema.parse({ name: '', email: 'bad-email', password: '123' }),
    ).toThrow();
    expect(() => loginSchema.parse({ email: '', password: '' })).toThrow();
  });
});
