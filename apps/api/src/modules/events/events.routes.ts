import { Router } from 'express';
import type { Pool } from 'pg';
import { authenticate, requireAdmin } from '../../middleware/auth.js';
import { EventsController } from './events.controller.js';
import { EventsRepository } from './events.repository.js';
import { EventsService } from './events.service.js';

export function createEventsRouter(pool: Pool): Router {
  const router = Router();
  const eventsRepo = new EventsRepository(pool);
  const eventsService = new EventsService(eventsRepo);
  const eventsController = new EventsController(eventsService);

  router.get('/', authenticate, eventsController.listUpcoming);
  router.get('/search', authenticate, eventsController.search);
  router.post('/', authenticate, requireAdmin, eventsController.create);
  router.put('/:id', authenticate, requireAdmin, eventsController.update);
  router.delete('/:id', authenticate, requireAdmin, eventsController.delete);
  router.post('/:id/add-seats', authenticate, requireAdmin, eventsController.addSeats);
  router.patch('/:id/pause', authenticate, requireAdmin, eventsController.setPaused);

  return router;
}
