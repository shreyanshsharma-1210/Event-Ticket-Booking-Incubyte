import { apiRequest } from './apiClient';

export interface AdminOverviewStats {
  totalEvents: number;
  upcomingEvents: number;
  soldOutEvents: number;
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalTicketsBooked: number;
  confirmedSalesTotal: number;
  eventBookingCounts: Record<string, { bookingCount: number; ticketsBooked: number }>;
}

export interface AdminBookingItem {
  id: string;
  customerName: string;
  customerEmail: string;
  eventCode: string;
  eventName: string;
  eventVenue: string;
  eventCategory: string;
  eventDate: string;
  tickets: number;
  unitPriceAtBooking: number;
  totalPrice: number;
  status: 'confirmed' | 'cancelled';
  bookedAt: string;
  cancelledAt: string | null;
}

export async function fetchAdminOverview(
  token: string,
  onUnauthorized?: () => void,
): Promise<AdminOverviewStats> {
  const data = await apiRequest<{ overview: AdminOverviewStats }>('/admin/overview', {
    token,
    onUnauthorized,
  });
  return data.overview;
}

export async function fetchAdminBookings(
  token: string,
  onUnauthorized?: () => void,
): Promise<AdminBookingItem[]> {
  const data = await apiRequest<{ bookings: AdminBookingItem[] }>('/admin/bookings', {
    token,
    onUnauthorized,
  });
  return data.bookings;
}
