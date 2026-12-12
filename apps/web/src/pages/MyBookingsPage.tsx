import { Calendar, MapPin, Ticket } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../contexts/auth-context';
import { getErrorMessage } from '../services/apiClient';
import { cancelBooking, fetchMyBookings } from '../services/bookingsService';
import type { BookingItem } from '../types/api';
import { formatEventDate, isEventStarted } from '../utils/dates';
import { formatPrice } from '../utils/money';

export function MyBookingsPage() {
  const { token, logout } = useAuth();
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const list = await fetchMyBookings(token, logout);
      setBookings(list);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId: string) => {
    if (!token || cancellingId) return;
    setCancellingId(bookingId);
    setError(null);
    setNotice(null);
    try {
      const updated = await cancelBooking(token, bookingId, logout);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? { ...b, status: updated.status, cancelledAt: updated.cancelledAt }
            : b,
        ),
      );
      setNotice('Booking cancelled and seats restored.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-400">
            View your confirmed tickets and cancelled booking history.
          </p>
        </div>
        <Link to="/" className="text-sm font-semibold text-[#C7F464] hover:underline">
          Browse Upcoming Events →
        </Link>
      </div>

      {notice && <Alert variant="success">{notice}</Alert>}
      {error && <Alert variant="error">{error}</Alert>}
      {loading && <Spinner label="Loading your bookings..." />}

      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-2xl border border-slate-800 bg-[#111827] p-10 text-center space-y-3">
          <p className="text-slate-300 font-medium">No bookings yet.</p>
          <Link
            to="/"
            className="inline-block rounded-xl bg-[#C7F464] px-4 py-2 text-sm font-bold text-slate-950 hover:bg-[#d6f887]"
          >
            Explore Events
          </Link>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            const started = booking.event ? isEventStarted(booking.event.eventDate) : false;
            const canCancel = !isCancelled && !started;

            return (
              <article
                key={booking.id}
                className="rounded-2xl border border-slate-800 bg-[#111827] p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-white">
                      {booking.event?.name ?? 'Event'}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                        isCancelled
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-500/30'
                          : 'bg-[#C7F464]/15 text-[#C7F464] border border-[#C7F464]/30'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  {booking.event && (
                    <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        {formatEventDate(booking.event.eventDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {booking.event.venue}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-4 text-sm text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <Ticket className="h-4 w-4 text-[#C7F464]" aria-hidden="true" />
                      {booking.tickets} ticket(s)
                    </span>
                    <span className="font-bold text-white">
                      Total: {formatPrice(booking.totalPrice)}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {canCancel ? (
                    <button
                      type="button"
                      disabled={cancellingId === booking.id}
                      onClick={() => void handleCancel(booking.id)}
                      className="rounded-xl border border-rose-500/50 bg-rose-950/40 px-4 py-2 text-sm font-semibold text-rose-200 hover:bg-rose-900/60 disabled:opacity-50"
                    >
                      {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500">
                      {isCancelled ? 'Cancelled' : 'Event already started'}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
