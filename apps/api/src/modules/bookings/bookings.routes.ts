import { Router } from 'express';
import type { Pool } from 'pg';
import { authenticate } from '../../middleware/auth.js';
import { BookingsController } from './bookings.controller.js';
import { BookingsRepository } from './bookings.repository.js';
import { BookingsService } from './bookings.service.js';

export function createBookingsRouter(pool: Pool): Router {
  const router = Router();
  const repo = new BookingsRepository(pool);
  const service = new BookingsService(pool, repo);
  const controller = new BookingsController(service);

  router.get('/me', authenticate, controller.myBookings);
  router.get('/:id/tickets', authenticate, controller.tickets);
  router.post('/:id/cancel', authenticate, controller.cancel);

  return router;
}

export function createEventBookingRouter(pool: Pool): Router {
  const router = Router();
  const repo = new BookingsRepository(pool);
  const service = new BookingsService(pool, repo);
  const controller = new BookingsController(service);

  router.post('/:id/book', authenticate, controller.book);

  return router;
}
