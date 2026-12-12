import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../common/errors.js';

interface PgErrorLike {
  code?: string;
  constraint?: string;
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  void _next;
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    const message = err.issues
      .map((i) => `${i.path.join('.') || 'input'}: ${i.message}`)
      .join('; ');
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message,
      },
    });
    return;
  }

  const pgErr = err as PgErrorLike;
  if (pgErr?.code === '23505') {
    res.status(409).json({
      error: {
        code: 'UNIQUE_VIOLATION',
        message: 'A record with that unique value already exists.',
      },
    });
    return;
  }

  if (pgErr?.code === '22P02') {
    res.status(400).json({
      error: {
        code: 'INVALID_IDENTIFIER',
        message: 'Invalid identifier format.',
      },
    });
    return;
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error('Unhandled error:', err);
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred.',
    },
  });
}
