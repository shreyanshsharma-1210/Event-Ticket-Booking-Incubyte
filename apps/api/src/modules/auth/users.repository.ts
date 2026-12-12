import type { Pool } from 'pg';
import type { UserRole } from './jwt.js';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: Date;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export function toSafeUser(row: Pick<UserRecord, 'id' | 'name' | 'email' | 'role'>): SafeUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
  };
}

export class UsersRepository {
  constructor(private readonly pool: Pool) {}

  async findByEmail(email: string): Promise<UserRecord | null> {
    const { rows } = await this.pool.query<UserRecord>(
      `SELECT id, name, email, password_hash, role, created_at
       FROM users
       WHERE LOWER(email) = LOWER($1)
       LIMIT 1`,
      [email],
    );
    return rows[0] ?? null;
  }

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<SafeUser> {
    const { rows } = await this.pool.query<UserRecord>(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'user')
       RETURNING id, name, email, role`,
      [input.name, input.email.toLowerCase(), input.passwordHash],
    );
    return toSafeUser(rows[0]!);
  }

  async upsertAdminUser(input: {
    name: string;
    email: string;
    passwordHash: string;
  }): Promise<SafeUser> {
    const { rows } = await this.pool.query<UserRecord>(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       ON CONFLICT (email)
       DO UPDATE SET name = EXCLUDED.name, password_hash = EXCLUDED.password_hash, role = 'admin', updated_at = NOW()
       RETURNING id, name, email, role`,
      [input.name, input.email.toLowerCase(), input.passwordHash],
    );
    return toSafeUser(rows[0]!);
  }
}
