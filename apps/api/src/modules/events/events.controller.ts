import type { NextFunction, Request, Response } from 'express';
import {
  addSeatsSchema,
  createEventSchema,
  eventIdParamSchema,
  pauseEventSchema,
  searchEventsQuerySchema,
  updateEventSchema,
} from './events.validation.js';
import type { EventsService } from './events.service.js';

export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = createEventSchema.parse(req.body);
      const result = await this.eventsService.createEvent(input);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  listUpcoming = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.eventsService.listUpcomingEvents();
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  search = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const query = searchEventsQuerySchema.parse(req.query);
      const result = await this.eventsService.searchEvents(query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = eventIdParamSchema.parse(req.params);
      const input = updateEventSchema.parse(req.body);
      const result = await this.eventsService.updateEvent(id, input);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = eventIdParamSchema.parse(req.params);
      const result = await this.eventsService.deleteEvent(id);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  addSeats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = eventIdParamSchema.parse(req.params);
      const input = addSeatsSchema.parse(req.body);
      const result = await this.eventsService.addSeats(id, input);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  setPaused = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = eventIdParamSchema.parse(req.params);
      const input = pauseEventSchema.parse(req.body);
      const result = await this.eventsService.setEventPaused(id, input);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };
}
