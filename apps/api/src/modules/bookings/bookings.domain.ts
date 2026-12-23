import { ConflictError, ForbiddenError, ValidationError } from '../../common/errors.js';

export const MAX_TICKETS_PER_BOOKING = 5;

export function assertMaxTicketsPerBooking(tickets: number): void {
  if (tickets > MAX_TICKETS_PER_BOOKING) {
    throw new ValidationError(
      `Not more than ${MAX_TICKETS_PER_BOOKING} tickets can be bought at a time.`,
      'MAX_TICKETS_EXCEEDED',
    );
  }
}

/**
 * Parses a decimal price string (e.g. "19.99") into exact integer cents
 * without floating-point arithmetic.
 */
export function parsePriceToCents(price: string | number): number {
  const normalized = String(price).trim();
  const match = /^(\d+)(?:\.(\d{1,2})\d*)?$/.exec(normalized);
  if (!match) {
    throw new ValidationError('Invalid monetary price value.', 'INVALID_PRICE');
  }
  const whole = Number(match[1]);
  const frac = (match[2] ?? '').padEnd(2, '0');
  return whole * 100 + Number(frac);
}

export function formatCentsToDecimal(cents: number): string {
  const whole = Math.floor(cents / 100);
  const remainder = String(cents % 100).padStart(2, '0');
  return `${whole}.${remainder}`;
}

export function calculateTotalPriceDecimal(unitPrice: string | number, tickets: number): string {
  const unitCents = parsePriceToCents(unitPrice);
  return formatCentsToDecimal(unitCents * tickets);
}

export function assertEventBookable(
  eventDate: Date | string,
  seatsAvailable: number,
  tickets: number,
  nowMs = Date.now(),
  isPaused = false,
): void {
  if (isPaused) {
    throw new ConflictError('Booking is currently paused for this event.', 'EVENT_PAUSED');
  }
  const startMs = eventDate instanceof Date ? eventDate.getTime() : Date.parse(eventDate);
  if (startMs <= nowMs) {
    throw new ValidationError(
      'Cannot book tickets for an event that has already started or passed.',
      'EVENT_ALREADY_STARTED',
    );
  }
  if (seatsAvailable < tickets) {
    throw new ConflictError(
      'Requested ticket count exceeds available seats.',
      'INSUFFICIENT_SEATS',
    );
  }
}

export function assertBookingCancellable(params: {
  bookingUserId: string;
  actorUserId: string;
  status: string;
  eventDate: Date | string;
  nowMs?: number;
}): void {
  if (params.bookingUserId !== params.actorUserId) {
    throw new ForbiddenError(
      'Only the booking owner can cancel this booking.',
      'NOT_BOOKING_OWNER',
    );
  }
  if (params.status !== 'confirmed') {
    throw new ConflictError('Booking is already cancelled.', 'BOOKING_ALREADY_CANCELLED');
  }
  const startMs =
    params.eventDate instanceof Date ? params.eventDate.getTime() : Date.parse(params.eventDate);
  if (startMs <= (params.nowMs ?? Date.now())) {
    throw new ValidationError(
      'Cannot cancel a booking after the event has started.',
      'EVENT_ALREADY_STARTED',
    );
  }
}
