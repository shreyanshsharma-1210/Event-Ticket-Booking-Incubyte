import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../common/errors.js';
import {
  bookingIdParamSchema,
  bookTicketsSchema,
  eventBookingParamSchema,
} from './bookings.validation.js';
import type { BookingsService } from './bookings.service.js';

export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  book = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const { id: eventId } = eventBookingParamSchema.parse(req.params);
      const { tickets } = bookTicketsSchema.parse(req.body);
      const result = await this.bookingsService.bookTickets(req.user.id, eventId, tickets);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  };

  myBookings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const result = await this.bookingsService.getMyBookings(req.user.id);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  tickets = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const { id: bookingId } = bookingIdParamSchema.parse(req.params);
      const result = await this.bookingsService.getBookingTickets(req.user.id, bookingId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };

  cancel = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError();
      }
      const { id: bookingId } = bookingIdParamSchema.parse(req.params);
      const result = await this.bookingsService.cancelBooking(req.user.id, bookingId);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  };
}
