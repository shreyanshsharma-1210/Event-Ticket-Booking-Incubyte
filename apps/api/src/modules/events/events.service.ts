import type {
  AddSeatsInput,
  CreateEventInput,
  PauseEventInput,
  SearchEventsQuery,
  UpdateEventInput,
} from './events.validation.js';
import type { EventDto, EventsRepository } from './events.repository.js';

export class EventsService {
  constructor(private readonly eventsRepo: EventsRepository) {}

  async createEvent(input: CreateEventInput): Promise<{ event: EventDto }> {
    const event = await this.eventsRepo.create(input);
    return { event };
  }

  async listUpcomingEvents(): Promise<{ events: EventDto[] }> {
    const events = await this.eventsRepo.findUpcoming();
    return { events };
  }

  async searchEvents(query: SearchEventsQuery): Promise<{ events: EventDto[] }> {
    const events = await this.eventsRepo.searchUpcoming(query);
    return { events };
  }

  async updateEvent(id: string, input: UpdateEventInput): Promise<{ event: EventDto }> {
    const event = await this.eventsRepo.update(id, input);
    return { event };
  }

  async deleteEvent(id: string): Promise<{ message: string }> {
    await this.eventsRepo.delete(id);
    return { message: 'Event deleted successfully.' };
  }

  async addSeats(id: string, input: AddSeatsInput): Promise<{ event: EventDto }> {
    const event = await this.eventsRepo.addSeats(id, input.seats);
    return { event };
  }

  async setEventPaused(id: string, input: PauseEventInput): Promise<{ event: EventDto }> {
    const event = await this.eventsRepo.setPaused(id, input.isPaused);
    return { event };
  }
}
