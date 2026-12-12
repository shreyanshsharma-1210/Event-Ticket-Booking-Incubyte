import jwt, { type SignOptions } from 'jsonwebtoken';
import { UnauthorizedError } from '../../common/errors.js';

export type UserRole = 'user' | 'admin';

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export function getJwtConfig(): { secret: string; expiresIn: string } {
  const secret = process.env.JWT_SECRET;
  if (!secret || !secret.trim()) {
    throw new Error('JWT_SECRET environment variable must be configured.');
  }
  return {
    secret,
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  };
}

export function signAuthToken(
  payload: AuthTokenPayload,
  secret: string,
  expiresIn: string,
): string {
  return jwt.sign(payload, secret, {
    algorithm: 'HS256',
    expiresIn: expiresIn as SignOptions['expiresIn'],
  });
}

export function verifyAuthToken(token: string, secret: string): AuthTokenPayload {
  try {
    const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] });
    if (
      typeof decoded !== 'object' ||
      decoded === null ||
      typeof decoded.sub !== 'string' ||
      typeof decoded.email !== 'string' ||
      (decoded.role !== 'user' && decoded.role !== 'admin')
    ) {
      throw new UnauthorizedError('Invalid authentication token.');
    }
    return {
      sub: decoded.sub,
      email: decoded.email,
      role: decoded.role,
    };
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      throw err;
    }
    throw new UnauthorizedError('Invalid or expired authentication token.');
  }
}
