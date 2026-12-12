import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../contexts/auth-context';
import { ApiClientError } from '../../services/apiClient';
import { fetchBookingTickets } from '../../services/bookingsService';
import type { BookingTicketsResponse } from '../../types/api';
import { Alert } from '../ui/Alert';
import { Spinner } from '../ui/Spinner';
import { StatusBadge } from '../ui/StatusBadge';

interface DigitalTicketModalProps {
  bookingId: string | null;
  open: boolean;
  onClose: () => void;
}

export function DigitalTicketModal({ bookingId, open, onClose }: DigitalTicketModalProps) {
  const { token, user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<BookingTicketsResponse | null>(null);
  const [qrImages, setQrImages] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !bookingId || !token) return;
    let active = true;

    setLoading(true);
    setError(null);
    setData(null);
    setQrImages({});

    fetchBookingTickets(token, bookingId, logout)
      .then(async (res) => {
        if (!active) return;
        setData(res);

        const validTickets = res.tickets.filter((t) => t.status === 'valid' && t.qrToken);
        const entries = await Promise.all(
          validTickets.map(async (ticket) => {
            const url = await QRCode.toDataURL(ticket.qrToken!, {
              width: 220,
              margin: 2,
              color: { dark: '#090909', light: '#FFFFFF' },
            });
            return [ticket.ticketNumber, url] as const;
          }),
        );
        if (active) {
          setQrImages(Object.fromEntries(entries));
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Unable to load your digital tickets right now.',
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [open, bookingId, token, logout]);

  if (!open) return null;

  const booking = data?.booking;
  const isCancelled = booking?.status === 'cancelled';
  const multiPass = (data?.tickets.length ?? 0) > 1 && !isCancelled;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Digital Ticket"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          multiPass ? 'max-w-[780px]' : 'max-w-[380px]'
        } max-h-[90vh] overflow-y-auto ep-animate-fade-up`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 shadow-[var(--ep-shadow-elevated)]">
              <Spinner label="Loading your digital tickets" size="sm" />
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 shadow-[var(--ep-shadow-elevated)]">
              <Alert variant="error">{error}</Alert>
            </div>
          ) : !data || !booking ? (
            <div className="rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 shadow-[var(--ep-shadow-elevated)]">
              <Alert variant="info">No ticket details are available for this booking.</Alert>
            </div>
          ) : isCancelled ? (
            <div className="rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 shadow-[var(--ep-shadow-elevated)]">
              <Alert variant="error">
                This booking has been cancelled. Associated digital tickets are no longer valid for
                entry.
              </Alert>
            </div>
          ) : data.tickets.length === 0 ? (
            <div className="rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] p-6 shadow-[var(--ep-shadow-elevated)]">
              <Alert variant="info">No active tickets found for this booking.</Alert>
            </div>
          ) : (
            <div className={multiPass ? 'grid gap-5 sm:grid-cols-2' : ''}>
              {data.tickets.map((ticket) => (
                <article
                  key={ticket.ticketNumber}
                  aria-label={`Admission pass ${ticket.ticketNumber}`}
                  className="relative overflow-hidden rounded-2xl border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] shadow-[var(--ep-shadow-elevated)] transition-colors hover:border-[var(--ep-accent)]"
                >
                  <div className="h-1 w-full bg-[var(--ep-accent)]" />

                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-sm font-semibold tracking-tight text-[var(--ep-text-primary)]">
                          Evenue
                        </span>
                        {booking.event?.eventCode && (
                          <span className="font-mono-meta rounded border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-surface)] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[var(--ep-accent)]">
                            {booking.event.eventCode}
                          </span>
                        )}
                      </div>
                      <StatusBadge tone="success">Valid</StatusBadge>
                    </div>

                    <div className="space-y-1">
                      <p className="font-mono-meta text-[10px] uppercase tracking-[0.18em] text-[var(--ep-text-muted)]">
                        Pass {ticket.ticketIndex} of {booking.tickets}
                      </p>
                      <h3 className="font-display text-xl font-semibold leading-snug text-[var(--ep-text-primary)]">
                        {booking.event?.name ?? 'Event Admission'}
                      </h3>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div>
                        <p className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--ep-text-muted)]">
                          Ticket ID
                        </p>
                        <p className="font-mono-meta mt-0.5 font-semibold text-[var(--ep-text-primary)]">
                          {ticket.ticketNumber}
                        </p>
                      </div>
                      {user?.name && (
                        <div>
                          <p className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[var(--ep-text-muted)]">
                            Pass Holder
                          </p>
                          <p className="mt-0.5 flex items-center gap-1 font-medium text-[var(--ep-text-primary)] truncate">
                            <User
                              className="h-3 w-3 shrink-0 text-[var(--ep-accent)]"
                              aria-hidden="true"
                            />
                            <span className="truncate">{user.name}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Perforation Stub Divider */}
                  <div className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className="absolute -left-2.5 h-5 w-5 rounded-full border border-[var(--ep-border-strong)] bg-[var(--ep-bg-primary)]"
                    />
                    <div className="w-full border-t border-dashed border-[var(--ep-border-strong)]" />
                    <span
                      aria-hidden="true"
                      className="absolute -right-2.5 h-5 w-5 rounded-full border border-[var(--ep-border-strong)] bg-[var(--ep-bg-primary)]"
                    />
                  </div>

                  {/* QR Stub Area */}
                  <div className="flex flex-col items-center justify-center bg-[var(--ep-bg-surface)] px-5 py-5 text-center space-y-2.5">
                    {qrImages[ticket.ticketNumber] ? (
                      <div className="rounded-xl border border-neutral-200 bg-white p-3 shadow-xs">
                        <img
                          src={qrImages[ticket.ticketNumber]}
                          alt={`QR code for ticket ${ticket.ticketNumber}`}
                          className="h-36 w-36 object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex h-40 w-40 items-center justify-center rounded-xl border border-[var(--ep-border-subtle)] bg-[var(--ep-bg-elevated)]">
                        <QrCode className="h-8 w-8 text-[var(--ep-text-muted)]" />
                      </div>
                    )}
                    <p className="inline-flex items-center gap-1.5 font-mono-meta text-[10px] uppercase tracking-[0.16em] text-[var(--ep-text-muted)]">
                      <ShieldCheck
                        className="h-3.5 w-3.5 text-[var(--ep-accent)]"
                        aria-hidden="true"
                      />
                      <span>Scan at venue entrance</span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[var(--ep-border-strong)] bg-[var(--ep-bg-elevated)] px-8 py-2.5 text-xs font-semibold tracking-[0.06em] text-[var(--ep-text-primary)] shadow-md hover:border-[var(--ep-accent)] hover:bg-[var(--ep-bg-subtle)] focus-visible:outline-2 focus-visible:outline-[var(--ep-accent)] transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
