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

    expect(() => registerSchema.parse({ name: '', email: 'bad-email', password: '123' })).toThrow();
    expect(() => loginSchema.parse({ email: '', password: '' })).toThrow();
  });

  it('enforces the 8-12 char password policy and email format rules', () => {
    const validPasswords = ['Passw0rd!', 'Abcdef1@', 'StrongP@ss12'];
    for (const password of validPasswords) {
      expect(() =>
        registerSchema.parse({ name: 'Test User', email: 'test@example.com', password }),
      ).not.toThrow();
    }

    const invalidPasswords = [
      '', // empty
      'Ab1!xyz', // < 8 chars
      'Abcdefgh123!@', // > 12 chars
      'abcdef1!gh', // missing uppercase
      'ABCDEF1!GH', // missing lowercase
      'Abcdefgh!@', // missing digit
      'Abcdef1234', // missing special character
      ' Abcdef1! ', // leading/trailing whitespace
      'Abcd ef1!', // internal whitespace
    ];
    for (const password of invalidPasswords) {
      expect(() =>
        registerSchema.parse({ name: 'Test User', email: 'test@example.com', password }),
      ).toThrow();
    }

    const invalidEmails = ['@example.com', 'user@', 'user@invalid', 'user.example.com', ''];
    for (const email of invalidEmails) {
      expect(() =>
        registerSchema.parse({ name: 'Test User', email, password: 'Password123!' }),
      ).toThrow();
    }
  });
});
