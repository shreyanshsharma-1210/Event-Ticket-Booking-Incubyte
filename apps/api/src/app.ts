import cors from 'cors';
import express from 'express';
import type { Pool } from 'pg';
import { getDefaultPool } from './db/pool.js';
import { errorHandler } from './middleware/error-handler.js';
import { createAdminRouter } from './modules/admin/admin.routes.js';
import { createAuthRouter } from './modules/auth/auth.routes.js';
import {
  createBookingsRouter,
  createEventBookingRouter,
} from './modules/bookings/bookings.routes.js';
import { createDocsRouter } from './modules/docs/swagger.routes.js';
import { createEventsRouter } from './modules/events/events.routes.js';

/**
 * Creates the Express application with modular routes and centralized error handling.
 */
export function createApp(pool?: Pool): express.Express {
  const app = express();
  const dbPool = pool ?? getDefaultPool();

  app.use(
    cors({
      origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
    }),
  );
  app.use(express.json());

  app.use('/api/docs', createDocsRouter());
  app.use('/api/auth', createAuthRouter(dbPool));
  app.use('/api/admin', createAdminRouter(dbPool));
  app.use('/api/events', createEventsRouter(dbPool));
  app.use('/api/events', createEventBookingRouter(dbPool));
  app.use('/api/bookings', createBookingsRouter(dbPool));

  app.use(errorHandler);

  return app;
}
