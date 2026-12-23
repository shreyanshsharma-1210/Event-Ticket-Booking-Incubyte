import type { Pool, PoolClient } from 'pg';
import { ConflictError, NotFoundError, ValidationError } from '../../common/errors.js';
import { withTransaction } from '../../db/pool.js';
import type { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './events.validation.js';

export interface EventRow {
  id: string;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  event_date: Date;
  ticket_price: string;
  seats_available: number;
  is_paused: boolean;
}

export interface EventDto {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: number;
  seatsAvailable: number;
  isPaused: boolean;
}

export function toEventDto(row: EventRow): EventDto {
  return {
    id: row.id,
    eventCode: row.event_code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    eventDate:
      row.event_date instanceof Date ? row.event_date.toISOString() : String(row.event_date),
    ticketPrice: Number(row.ticket_price),
    seatsAvailable: row.seats_available,
    isPaused: row.is_paused,
  };
}

const EVENT_COLUMNS = `id, event_code, name, venue, category, event_date, ticket_price, seats_available, is_paused`;

export class EventsRepository {
  constructor(private readonly pool: Pool) {}

  async create(input: CreateEventInput): Promise<EventDto> {
    try {
      const { rows } = await this.pool.query<EventRow>(
        `INSERT INTO events (event_code, name, venue, category, event_date, ticket_price, seats_available)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING ${EVENT_COLUMNS}`,
        [
          input.eventCode,
          input.name,
          input.venue,
          input.category,
          input.eventDate,
          input.ticketPrice,
          input.seatsAvailable,
        ],
      );
      return toEventDto(rows[0]!);
    } catch (err) {
      if ((err as { code?: string }).code === '23505') {
        throw new ConflictError(
          'An event with this event code already exists.',
          'DUPLICATE_EVENT_CODE',
        );
      }
      throw err;
    }
  }

  async findUpcoming(): Promise<EventDto[]> {
    const { rows } = await this.pool.query<EventRow>(
      `SELECT ${EVENT_COLUMNS}
       FROM events
       WHERE event_date > NOW()
       ORDER BY event_date ASC, created_at ASC`,
    );
    return rows.map(toEventDto);
  }

  async searchUpcoming(filters: SearchEventsQuery): Promise<EventDto[]> {
    const conditions: string[] = ['event_date > NOW()'];
    const values: unknown[] = [];

    const pushParam = (val: unknown): string => {
      values.push(val);
      return `$${values.length}`;
    };

    if (filters.name) {
      conditions.push(`name ILIKE ${pushParam(`%${filters.name}%`)}`);
    }
    if (filters.venue) {
      conditions.push(`venue ILIKE ${pushParam(`%${filters.venue}%`)}`);
    }
    if (filters.category) {
      conditions.push(`LOWER(category) = LOWER(${pushParam(filters.category)})`);
    }
    if (filters.startDate) {
      conditions.push(`event_date >= ${pushParam(filters.startDate)}`);
    }
    if (filters.endDate) {
      conditions.push(`event_date <= ${pushParam(filters.endDate)}`);
    }
    if (filters.minPrice !== undefined) {
      conditions.push(`ticket_price >= ${pushParam(filters.minPrice)}`);
    }
    if (filters.maxPrice !== undefined) {
      conditions.push(`ticket_price <= ${pushParam(filters.maxPrice)}`);
    }

    const { rows } = await this.pool.query<EventRow>(
      `SELECT ${EVENT_COLUMNS}
       FROM events
       WHERE ${conditions.join(' AND ')}
       ORDER BY event_date ASC, created_at ASC`,
      values,
    );
    return rows.map(toEventDto);
  }

  async update(id: string, input: UpdateEventInput): Promise<EventDto> {
    const columnMap: Array<[keyof UpdateEventInput, string]> = [
      ['eventCode', 'event_code'],
      ['name', 'name'],
      ['venue', 'venue'],
      ['category', 'category'],
      ['eventDate', 'event_date'],
      ['ticketPrice', 'ticket_price'],
      ['seatsAvailable', 'seats_available'],
    ];

    const assignments: string[] = [];
    const values: unknown[] = [];

    for (const [key, col] of columnMap) {
      if (input[key] !== undefined) {
        values.push(input[key]);
        assignments.push(`${col} = $${values.length}`);
      }
    }

    assignments.push('updated_at = NOW()');
    values.push(id);

    try {
      const { rows } = await this.pool.query<EventRow>(
        `UPDATE events
         SET ${assignments.join(', ')}
         WHERE id = $${values.length}
         RETURNING ${EVENT_COLUMNS}`,
        values,
      );
      if (!rows[0]) {
        throw new NotFoundError('Event not found.', 'EVENT_NOT_FOUND');
      }
      return toEventDto(rows[0]);
    } catch (err) {
      if ((err as { code?: string }).code === '23505') {
        throw new ConflictError(
          'An event with this event code already exists.',
          'DUPLICATE_EVENT_CODE',
        );
      }
      throw err;
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const result = await this.pool.query('DELETE FROM events WHERE id = $1', [id]);
      if (result.rowCount === 0) {
        throw new NotFoundError('Event not found.', 'EVENT_NOT_FOUND');
      }
    } catch (err) {
      if ((err as { code?: string }).code === '23503') {
        throw new ConflictError(
          'Cannot delete an event that has existing bookings.',
          'EVENT_HAS_BOOKINGS',
        );
      }
      throw err;
    }
  }

  async addSeats(id: string, seatsToAdd: number): Promise<EventDto> {
    return withTransaction(this.pool, async (client: PoolClient) => {
      const { rows: existing } = await client.query<EventRow>(
        `SELECT ${EVENT_COLUMNS} FROM events WHERE id = $1 FOR UPDATE`,
        [id],
      );
      const event = existing[0];
      if (!event) {
        throw new NotFoundError('Event not found.', 'EVENT_NOT_FOUND');
      }
      if (new Date(event.event_date).getTime() <= Date.now()) {
        throw new ValidationError(
          'Cannot add seats to an event that has already started.',
          'EVENT_ALREADY_STARTED',
        );
      }

      const { rows: updated } = await client.query<EventRow>(
        `UPDATE events
         SET seats_available = seats_available + $1, updated_at = NOW()
         WHERE id = $2
         RETURNING ${EVENT_COLUMNS}`,
        [seatsToAdd, id],
      );
      return toEventDto(updated[0]!);
    });
  }

  async setPaused(id: string, isPaused: boolean): Promise<EventDto> {
    const { rows } = await this.pool.query<EventRow>(
      `UPDATE events
       SET is_paused = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING ${EVENT_COLUMNS}`,
      [isPaused, id],
    );
    if (!rows[0]) {
      throw new NotFoundError('Event not found.', 'EVENT_NOT_FOUND');
    }
    return toEventDto(rows[0]);
  }
}
