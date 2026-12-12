# EventPulse — Manual Admin & Customer Testing Guide

## 1. Prerequisites & Local URLs

Ensure both local development servers are running:
- **Frontend:** `http://localhost:5173/`
- **Login:** `http://localhost:5173/login`
- **Admin Dashboard:** `http://localhost:5173/admin`
- **Backend API:** `http://localhost:4000/`

Start them if not already running:
```powershell
npm run dev:api
npm run dev:web
```

---

## 2. Provision the Admin Test Account

Add the following to your local `.env` file (choosing your own strong password of at least 8 characters):

```dotenv
ADMIN_NAME=EventPulse Test Admin
ADMIN_EMAIL=admin@eventpulse.test
ADMIN_PASSWORD=<your-strong-password>
```

Run the idempotent admin seed script:

```powershell
npm run seed:admin --workspace=@event-booking/api
```

---

## 3. Manual Testing Walkthrough

1. **Log in as Admin:**
   - Open `http://localhost:5173/login` and sign in with `admin@eventpulse.test` and your configured password.
   - Confirm the **Admin** link appears in the top navigation bar.
2. **Open the Admin Dashboard (`/admin`):**
   - Navigate to `http://localhost:5173/admin`.
   - Inspect **Overview** metrics (`Total Events`, `Upcoming Events`, `Sold-Out Events`, `Confirmed Bookings`, `Cancelled Bookings`, `Tickets Booked`, `Confirmed Ticket Sales` in INR `₹`).
3. **Create a Demo Event:**
   - Use the **Create New Event** form (`Event code`, `Event name`, `Venue`, `Category`, `Event date`, `Ticket price (INR ₹)`, `Initial seats`).
   - Verify validation prevents duplicate event codes, negative prices/seats, and past dates.
4. **Edit the Event & Add Seats:**
   - In **Manage Events**, click **Edit** on your new event, update its name/venue/price, and save.
   - Enter a positive integer in **Seats to add** and click **+ Add Seats** to verify inventory increments safely.
   - Try clicking **Delete** on an event with existing bookings to confirm deletion is blocked (`409`) to preserve booking history.
5. **Verify on Customer Homepage (`/`):**
   - Click **Return to Store** (`http://localhost:5173/`).
   - Verify the **Featured Events Carousel** cycles through 3–5 varied eligible events every 5.5s, pauses on hover, and supports clicking pagination dots and Prev/Next controls.
   - Confirm all prices display in **INR (`₹`)**.
6. **Book & Cancel as a Normal User:**
   - Sign out, register/sign in as a normal customer at `http://localhost:5173/register`.
   - Confirm the **Admin** nav link is hidden and visiting `http://localhost:5173/admin` displays **Access Unavailable** (`403` enforced on backend APIs).
   - Open an event, select tickets, confirm the booking, and verify the booking in **My Bookings** (`/bookings`).
   - Sign back in as Admin, open `/admin` → **Bookings** tab, and verify the customer name, email, event, quantity, unit price, total (`₹`), and `confirmed` status appear.
   - Sign back in as the customer, cancel the booking in **My Bookings**, and verify the status updates to `cancelled` and available seats are restored.
