import type { EventItem } from '../types/api';
import { apiRequest } from './apiClient';

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export interface CreateEventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export type UpdateEventPayload = Partial<CreateEventPayload>;

export async function fetchUpcomingEvents(
  token: string,
  onUnauthorized?: () => void,
): Promise<EventItem[]> {
  const data = await apiRequest<{ events: EventItem[] }>('/events', {
    token,
    onUnauthorized,
  });
  return data.events;
}

export async function searchUpcomingEvents(
  token: string,
  filters: EventSearchFilters,
  onUnauthorized?: () => void,
): Promise<EventItem[]> {
  const params = new URLSearchParams();
  if (filters.name?.trim()) params.set('name', filters.name.trim());
  if (filters.venue?.trim()) params.set('venue', filters.venue.trim());
  if (filters.category?.trim()) params.set('category', filters.category.trim());
  if (filters.startDate) params.set('startDate', new Date(filters.startDate).toISOString());
  if (filters.endDate) params.set('endDate', new Date(filters.endDate).toISOString());
  if (filters.minPrice !== undefined && filters.minPrice !== '') {
    params.set('minPrice', filters.minPrice);
  }
  if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
    params.set('maxPrice', filters.maxPrice);
  }

  const query = params.toString();
  const path = query ? `/events/search?${query}` : '/events/search';
  const data = await apiRequest<{ events: EventItem[] }>(path, {
    token,
    onUnauthorized,
  });
  return data.events;
}

export async function createEvent(
  token: string,
  payload: CreateEventPayload,
  onUnauthorized?: () => void,
): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>('/events', {
    method: 'POST',
    token,
    body: payload,
    onUnauthorized,
  });
  return data.event;
}

export async function updateEvent(
  token: string,
  eventId: string,
  payload: UpdateEventPayload,
  onUnauthorized?: () => void,
): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>(`/events/${eventId}`, {
    method: 'PUT',
    token,
    body: payload,
    onUnauthorized,
  });
  return data.event;
}

export async function deleteEvent(
  token: string,
  eventId: string,
  onUnauthorized?: () => void,
): Promise<void> {
  await apiRequest<{ message: string }>(`/events/${eventId}`, {
    method: 'DELETE',
    token,
    onUnauthorized,
  });
}

export async function addSeatsToEvent(
  token: string,
  eventId: string,
  seats: number,
  onUnauthorized?: () => void,
): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>(`/events/${eventId}/add-seats`, {
    method: 'POST',
    token,
    body: { seats },
    onUnauthorized,
  });
  return data.event;
}

export async function setEventPaused(
  token: string,
  eventId: string,
  isPaused: boolean,
  onUnauthorized?: () => void,
): Promise<EventItem> {
  const data = await apiRequest<{ event: EventItem }>(`/events/${eventId}/pause`, {
    method: 'PATCH',
    token,
    body: { isPaused },
    onUnauthorized,
  });
  return data.event;
}
