import { z } from 'zod';
import { MAX_TICKETS_PER_BOOKING } from './bookings.domain.js';

export const bookingIdParamSchema = z.object({
  id: z.string().uuid('Invalid booking ID format.'),
});

export const eventBookingParamSchema = z.object({
  id: z.string().uuid('Invalid event ID format.'),
});

export const bookTicketsSchema = z.object({
  tickets: z
    .number()
    .int('Ticket quantity must be a whole integer.')
    .min(1, 'At least 1 ticket must be requested.')
    .max(
      MAX_TICKETS_PER_BOOKING,
      `Not more than ${MAX_TICKETS_PER_BOOKING} tickets can be bought at a time.`,
    ),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
