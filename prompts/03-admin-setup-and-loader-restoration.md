# Admin Account Setup & Page Loader Restoration (Reconstructed Summary)

> **Note:** This is a reconstructed summary of the prompts for admin credential configuration and loader separation.

1. **Test Admin Account Setup:** Inspected `.env` requirements (`ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`), verified `.env` is Git-ignored, and prepared idempotent admin provisioning via `npm run seed:admin --workspace=@event-booking/api`.
2. **Restore Original Page Loaders:** Limited the full-screen `SplashLoader` exclusively to initial application startup and full browser reloads, and restored the original beat-style progress-line `Spinner` for page-level data fetching (including My Bookings, Explore, Event Details, and Admin).
