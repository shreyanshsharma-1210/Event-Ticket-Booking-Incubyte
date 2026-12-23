import { z } from 'zod';

export const eventIdParamSchema = z.object({
  id: z.string().uuid('Invalid event ID format.'),
});

const isoDateTimeString = z
  .string()
  .refine((val) => !Number.isNaN(Date.parse(val)), {
    message: 'Invalid ISO-8601 date/time value.',
  })
  .transform((val) => new Date(val).toISOString());

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, 'Event code is required.').max(64),
  name: z.string().trim().min(1, 'Event name is required.').max(200),
  venue: z.string().trim().min(1, 'Venue is required.').max(200),
  category: z.string().trim().min(1, 'Category is required.').max(80),
  eventDate: isoDateTimeString,
  ticketPrice: z
    .number()
    .finite()
    .min(0, 'Ticket price must be non-negative.')
    .max(99_999_999.99, 'Ticket price exceeds maximum supported amount.'),
  seatsAvailable: z
    .number()
    .int('Seats must be a whole integer.')
    .min(0, 'Seats cannot be negative.')
    .max(1_000_000, 'Seats count exceeds maximum supported capacity.'),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one event field must be provided for update.',
  });

export const addSeatsSchema = z.object({
  seats: z
    .number()
    .int('Seats must be a whole integer.')
    .min(1, 'At least 1 seat must be added.')
    .max(1_000_000, 'Seats to add exceeds maximum supported batch size.'),
});

export const pauseEventSchema = z.object({
  isPaused: z.boolean(),
});

const optionalNonNegNumber = z.preprocess(
  (v) => (v === undefined || String(v).trim() === '' ? undefined : Number(String(v).trim())),
  z
    .number()
    .finite('Price filter must be a valid number.')
    .min(0, 'Price filter must be non-negative.')
    .optional(),
);

const optionalIsoDate = z.preprocess(
  (v) => (v === undefined || v === '' ? undefined : String(v)),
  isoDateTimeString.optional(),
);

export const searchEventsQuerySchema = z
  .object({
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z.string().trim().min(1).optional(),
    startDate: optionalIsoDate,
    endDate: optionalIsoDate,
    minPrice: optionalNonNegNumber,
    maxPrice: optionalNonNegNumber,
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'Minimum price cannot be greater than maximum price.',
  })
  .refine(
    (q) =>
      q.startDate === undefined ||
      q.endDate === undefined ||
      Date.parse(q.startDate) <= Date.parse(q.endDate),
    { message: 'Start date cannot be after end date.' },
  );

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
export type PauseEventInput = z.infer<typeof pauseEventSchema>;
export type SearchEventsQuery = z.infer<typeof searchEventsQuerySchema>;
