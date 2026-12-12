# Frontend Design Reference — Ticketgenie-Inspired Event Booking UX

**Reference URL:** `https://ticketgenie.in/`  
**Inspection Status & Limitations:**  
- Live browser inspection via Chrome DevTools was **unavailable** (`DevToolsActivePort` ENOENT — Chrome remote debugging was not active on the host). Therefore, visual layout details, internal authenticated checkout flows, and live DOM styles on `ticketgenie.in` were **not** directly inspected.
- Public web-search indexing (`site:ticketgenie.in`) confirmed Ticketgenie is an online event ticketing platform in India supporting sports leagues, concerts, live shows, seasonal festivals, and organizer event management.

---

## 1. UX Patterns Selected for Our Application

| Pattern | How It Is Implemented in Our SPA |
| :--- | :--- |
| **Dark-Mode Event Discovery Aesthetic** | Charcoal/navy foundation (`#0B0F19` background, `#111827` / `#161E2E` cards, `#1F2937` borders) with crisp white/slate typography and high-contrast neon lime (`#C7F464`) primary CTAs. |
| **Sticky Top Navigation** | Brand wordmark (`EventPulse` / original identity), primary links (`Events`, `My Bookings`, `Admin` when role is `admin`), user badge, and `Sign Out` / `Sign In` CTA with mobile menu drawer. |
| **Featured Hero & Discovery Grid** | Highlighted upcoming featured event banner at the top of the dashboard with direct CTA, followed by a responsive 1/2/3-column grid of upcoming event cards. |
| **Category & Multi-Criteria Search Bar** | Prominent search bar (`name`, `venue`) paired with quick category pills (`All`, `Concert`, `Conference`, `Sports`, `Theatre`) and expandable date/price range filters (`GET /api/events/search`). |
| **High-Clarity Event Cards** | Original category-themed SVG/gradient artwork header, category badge, event date/time, venue, ticket price (`$XX.XX`), remaining seats badge (with `Sold Out` / `Started` visual state), and `"Book"` / `"View Details"` CTA. |
| **Event Detail & Booking Summary** | Split layout: rich event banner + details on the left, sticky ticket-quantity selector (`-` / `+` whole-integer controls), exact integer-cents price breakdown, and `"Confirm Booking"` CTA on the right. |
| **My Bookings History** | Dedicated `/bookings` page clearly separating `Confirmed` (green/lime badge, eligible `"Cancel Booking"` button) and `Cancelled` (muted rose/slate badge, preserved history) cards. |

---

## 2. Adapted vs. Not Copied
- **Original Identity:** Uses original naming, original Tailwind CSS styling, and original inline SVG/gradient event artwork—zero Ticketgenie logos, trademarks, copyrighted copy, or scraped assets.
- **Backend-Aligned Constraints:** Because `GET /api/events` and `GET /api/events/search` are JWT-protected per our assessment specification (`OQ-002`), unauthenticated visitors are routed cleanly to `/login` / `/register` before accessing discovery.
