import type { BookingItem, BookingTicketsResponse } from '../types/api';
import { apiRequest } from './apiClient';

export async function bookEventTickets(
  token: string,
  eventId: string,
  tickets: number,
  onUnauthorized?: () => void,
): Promise<BookingItem> {
  const data = await apiRequest<{ booking: BookingItem }>(`/events/${eventId}/book`, {
    method: 'POST',
    token,
    body: { tickets },
    onUnauthorized,
  });
  return data.booking;
}

export async function fetchMyBookings(
  token: string,
  onUnauthorized?: () => void,
): Promise<BookingItem[]> {
  const data = await apiRequest<{ bookings: BookingItem[] }>('/bookings/me', {
    token,
    onUnauthorized,
  });
  return data.bookings;
}

export async function cancelBooking(
  token: string,
  bookingId: string,
  onUnauthorized?: () => void,
): Promise<BookingItem> {
  const data = await apiRequest<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
    token,
    onUnauthorized,
  });
  return data.booking;
}

export async function fetchBookingTickets(
  token: string,
  bookingId: string,
  onUnauthorized?: () => void,
): Promise<BookingTicketsResponse> {
  return apiRequest<BookingTicketsResponse>(`/bookings/${bookingId}/tickets`, {
    token,
    onUnauthorized,
  });
}
