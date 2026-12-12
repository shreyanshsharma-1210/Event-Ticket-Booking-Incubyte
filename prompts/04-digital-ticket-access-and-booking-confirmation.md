# Digital Ticket Access & Booking Confirmation Flow (Reconstructed Summary)

> **Note:** This is a reconstructed summary of the prompt fixing My Bookings ticket access and completing the booking review/success flow.

1. **Backend Digital Ticket Retrieval:** Added `GET /api/bookings/:id/tickets` (`authenticate` + booking-owner authorization) generating per-ticket identifiers and HMAC-SHA256 signed QR tokens for confirmed bookings, and returning `qrToken: null` for cancelled bookings.
2. **Digital Ticket Modal:** Added `DigitalTicketModal.tsx` rendering scannable QR codes via `qrcode` for all tickets in a booking (including 9-ticket bookings).
3. **Booking Review & Confirmation Dialogs:** Updated `EventDetailPage.tsx` so clicking **Book Tickets** opens a **Review Your Booking** dialog (INR total, Cancel / Confirm Booking) before creating a booking, followed by a **Booking Confirmed** success dialog with animated checkmark (`prefers-reduced-motion` compliant), **View Ticket**, and **Done**.
4. **Cancellation Feedback:** Simplified customer-facing cancellation message to `"Booking cancelled."`.
