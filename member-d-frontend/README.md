# Member D — Bookings Frontend (HTML, CSS & JavaScript)

This folder contains the **HTML, CSS, and vanilla JavaScript** frontend for **Member D's tasks** in the Event Ticketing Platform:

1. **Book tickets (`event.html` + `js/booking.js`)**: Attendee selects a ticket type and quantity, completes a **simulated checkout**, and receives a unique ticket code (`TKT-XXXXXXXX`).
2. **Capacity rule (`js/data.js` + `js/booking.js`)**: Checks remaining ticket availability before booking and blocks bookings that exceed remaining seats with a clear `"Sold out"` message. *(When we build the backend later, we will enforce this atomically in MongoDB for simultaneous requests.)*
3. **My Bookings (`my-bookings.html` + `js/my-bookings.js`)**: Shows all of the attendee's bookings (event, ticket type, quantity, total price, status, ticket code).
4. **Cancel booking (`my-bookings.html` + `js/my-bookings.js`)**: Cancels a confirmed booking and returns its tickets to the event's remaining availability.

---

## How to Run

No installation or server is required for this phase!
Simply double-click **`index.html`** to open it in any browser (or use the **Live Server** extension in VS Code).

All sample events and bookings are stored in your browser's `localStorage`. Click **"Reset Sample Data"** on the Events page anytime to restore the initial tickets and bookings.

---

## Files Overview

```text
member-d-frontend/
├── index.html          ← Temporary Events list so you can click an event to test booking
├── event.html          ← Event details + Member D's Booking Panel (Choose -> Checkout -> Ticket Code)
├── my-bookings.html    ← Member D's My Bookings page + Cancel Booking button
├── css/
│   └── style.css       ← Clean shared CSS for all pages
└── js/
    ├── data.js         ← Sample data & localStorage helpers (later replaced with backend fetch calls)
    ├── events.js       ← Renders the temporary events list on index.html
    ├── booking.js      ← Booking panel logic, capacity check, and simulated checkout
    └── my-bookings.js  ← Renders My Bookings and handles cancelling a booking
```
