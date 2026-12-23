export type UserRole = 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface EventItem {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  eventDate: string;
  ticketPrice: number;
  seatsAvailable: number;
  isPaused?: boolean;
}

export interface BookingItem {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPriceAtBooking: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
  event?: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    eventDate: string;
  };
}

export interface DigitalTicketItem {
  ticketNumber: string;
  ticketIndex: number;
  status: 'valid' | 'cancelled';
  qrToken: string | null;
}

export interface BookingTicketsResponse {
  booking: BookingItem;
  tickets: DigitalTicketItem[];
}

export interface ApiErrorPayload {
  error?: {
    code?: string;
    message?: string;
  };
}
