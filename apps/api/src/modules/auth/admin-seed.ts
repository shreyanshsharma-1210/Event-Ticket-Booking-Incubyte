import type { Pool } from 'pg';
import { hashPassword } from './password.js';
import { type SafeUser, UsersRepository } from './users.repository.js';

export interface AdminSeedInput {
  name: string;
  email: string;
  password: string;
}

/**
 * Idempotently provisions or updates an administrator account.
 * Designed for CLI/bootstrap usage rather than public registration.
 */
export async function provisionAdmin(pool: Pool, input: AdminSeedInput): Promise<SafeUser> {
  const trimmedEmail = input.email.trim();
  if (
    !input.name.trim() ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail) ||
    input.password.length < 8
  ) {
    throw new Error('Admin name, valid email, and password (>= 8 chars) are required.');
  }
  const repo = new UsersRepository(pool);
  const passwordHash = await hashPassword(input.password);
  return repo.upsertAdminUser({
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash,
  });
}
