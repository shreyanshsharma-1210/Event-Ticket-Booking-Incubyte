import { Router, type NextFunction, type Request, type Response } from 'express';
import type { Pool } from 'pg';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { AdminRepository } from './admin.repository.js';

export function createAdminRouter(pool: Pool): Router {
  const router = Router();
  const repo = new AdminRepository(pool);

  router.use(authenticate, requireAdmin);

  router.get('/overview', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const overview = await repo.getOverviewStats();
      res.status(200).json({ overview });
    } catch (err) {
      next(err);
    }
  });

  router.get('/bookings', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const bookings = await repo.listAllBookings();
      res.status(200).json({ bookings });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
