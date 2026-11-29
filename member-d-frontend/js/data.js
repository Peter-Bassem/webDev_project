/* =========================================================
   data.js  -  FAKE DATA + helper functions
   ---------------------------------------------------------
   There is no backend yet, so we keep everything in the
   browser's localStorage. Every page loads this file first.

   LATER: when the backend is ready, only the functions in
   the "FAKE BACKEND" section need to change (to use fetch).
   ========================================================= */

// The "logged in" user (fake until Member A builds login)
const CURRENT_USER = { id: 'u1', name: 'Ali Attendee' };

const CURRENCY = 'EGP';

// Returns a date X days from today at 19:00 (as text)
function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(19, 0, 0, 0);
  return date.toISOString();
}

// Sample events. Each event has its ticket types inside it.
// "remaining" = how many tickets are still available.
const SAMPLE_EVENTS = [
  {
    id: 'e1',
    title: 'Summer Music Concert',
    description: 'An evening of live music in the open air with local bands.',
    category: 'Music',
    date: daysFromNow(10),
    venue: 'City Park Arena',
    image: 'https://picsum.photos/seed/concert/800/400',
    status: 'active',
    ticketTypes: [
      { id: 't1', name: 'General', price: 150, quantity: 100, remaining: 98 },
      { id: 't2', name: 'VIP', price: 500, quantity: 10, remaining: 10 },
    ],
  },
  {
    id: 'e2',
    title: 'Tech Talk: Intro to AI',
    description: 'A beginner friendly talk about AI. Only a few seats left!',
    category: 'Technology',
    date: daysFromNow(5),
    venue: 'University Hall B',
    image: 'https://picsum.photos/seed/tech/800/400',
    status: 'active',
    ticketTypes: [
      { id: 't3', name: 'Student', price: 0, quantity: 3, remaining: 3 },
      { id: 't4', name: 'Regular', price: 50, quantity: 2, remaining: 0 },
    ],
  },
  {
    id: 'e3',
    title: 'Food Festival',
    description: 'This event was cancelled by the organizer.',
    category: 'Food',
    date: daysFromNow(15),
    venue: 'Downtown Square',
    image: 'https://picsum.photos/seed/food/800/400',
    status: 'cancelled',
    ticketTypes: [{ id: 't5', name: 'General', price: 80, quantity: 50, remaining: 50 }],
  },
  {
    id: 'e4',
    title: 'Photography Workshop',
    description: 'This event already happened.',
    category: 'Education',
    date: daysFromNow(-20),
    venue: 'Room 101',
    image: 'https://picsum.photos/seed/photo/800/400',
    status: 'active',
    ticketTypes: [{ id: 't6', name: 'General', price: 30, quantity: 20, remaining: 20 }],
  },
];

// One booking already exists so "My Bookings" is not empty at the start
const SAMPLE_BOOKINGS = [
  {
    id: 'b1',
    userId: 'u1',
    eventId: 'e1',
    ticketTypeId: 't1',
    quantity: 2,
    totalPrice: 300,
    ticketCode: 'TKT-SEED0001',
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  },
];

/* =========================================================
   FAKE BACKEND  (replace these with fetch() calls later)
   ========================================================= */

// Put the sample data in localStorage the first time
function setupData() {
  if (!localStorage.getItem('events')) {
    localStorage.setItem('events', JSON.stringify(SAMPLE_EVENTS));
  }
  if (!localStorage.getItem('bookings')) {
    localStorage.setItem('bookings', JSON.stringify(SAMPLE_BOOKINGS));
  }
}

// Delete everything and start again with the sample data
function resetData() {
  localStorage.removeItem('events');
  localStorage.removeItem('bookings');
  setupData();
}

function getEvents() {
  return JSON.parse(localStorage.getItem('events'));
}

function saveEvents(events) {
  localStorage.setItem('events', JSON.stringify(events));
}

function getEventById(eventId) {
  return getEvents().find(function (event) {
    return event.id === eventId;
  });
}

function getAllBookings() {
  return JSON.parse(localStorage.getItem('bookings'));
}

function saveBookings(bookings) {
  localStorage.setItem('bookings', JSON.stringify(bookings));
}

// Only the bookings of the logged-in user, newest first
function getMyBookings() {
  return getAllBookings()
    .filter(function (booking) {
      return booking.userId === CURRENT_USER.id;
    })
    .reverse();
}

// Creates a booking. Returns { ok: true, booking } or { ok: false, message }
function createBooking(eventId, ticketTypeId, quantity) {
  const events = getEvents();
  const event = events.find(function (e) { return e.id === eventId; });

  if (!event) {
    return { ok: false, message: 'Event not found' };
  }
  if (event.status === 'cancelled') {
    return { ok: false, message: 'This event is cancelled and cannot be booked' };
  }
  if (new Date(event.date) < new Date()) {
    return { ok: false, message: 'This event has already happened' };
  }

  const ticketType = event.ticketTypes.find(function (t) { return t.id === ticketTypeId; });
  if (!ticketType) {
    return { ok: false, message: 'Ticket type not found' };
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    return { ok: false, message: 'Quantity must be at least 1' };
  }

  // CAPACITY RULE (frontend version).
  // The real protection against overselling will be in the backend later.
  if (quantity > ticketType.remaining) {
    if (ticketType.remaining === 0) {
      return { ok: false, message: 'Sold out' };
    }
    return { ok: false, message: 'Sold out: only ' + ticketType.remaining + ' ticket(s) left' };
  }

  // Take the tickets
  ticketType.remaining = ticketType.remaining - quantity;
  saveEvents(events);

  // Save the booking
  const booking = {
    id: 'b' + Date.now(),
    userId: CURRENT_USER.id,
    eventId: event.id,
    ticketTypeId: ticketType.id,
    quantity: quantity,
    totalPrice: ticketType.price * quantity,
    ticketCode: generateTicketCode(),
    status: 'confirmed',
    createdAt: new Date().toISOString(),
  };
  const bookings = getAllBookings();
  bookings.push(booking);
  saveBookings(bookings);

  return { ok: true, booking: booking };
}

// Cancels a booking and gives the tickets back. Returns { ok, message }
function cancelBooking(bookingId) {
  const bookings = getAllBookings();
  const booking = bookings.find(function (b) { return b.id === bookingId; });

  if (!booking || booking.userId !== CURRENT_USER.id) {
    return { ok: false, message: 'Booking not found' };
  }
  if (booking.status !== 'confirmed') {
    return { ok: false, message: 'This booking cannot be cancelled' };
  }

  booking.status = 'cancelled';
  saveBookings(bookings);

  // Return the tickets to availability
  const events = getEvents();
  const event = events.find(function (e) { return e.id === booking.eventId; });
  if (event) {
    const ticketType = event.ticketTypes.find(function (t) { return t.id === booking.ticketTypeId; });
    if (ticketType) {
      ticketType.remaining = ticketType.remaining + booking.quantity;
      saveEvents(events);
    }
  }

  return { ok: true };
}

/* =========================================================
   SMALL HELPERS (used on many pages)
   ========================================================= */

// Makes a random code like "TKT-3F9A1C2B"
function generateTicketCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'TKT-';
  for (let i = 0; i < 8; i++) {
    code += letters[Math.floor(Math.random() * letters.length)];
  }
  return code;
}

function formatDate(dateText) {
  return new Date(dateText).toLocaleString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatPrice(amount) {
  if (amount === 0) {
    return 'Free';
  }
  return amount + ' ' + CURRENCY;
}

// Reads a value from the page URL, e.g. event.html?id=e1 -> getUrlParam('id') = 'e1'
function getUrlParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

// Show the user's name in the navbar on every page
function showUserName() {
  const userSpan = document.getElementById('user-name');
  if (userSpan) {
    userSpan.textContent = '👤 ' + CURRENT_USER.name;
  }
}

// Run on every page
setupData();
document.addEventListener('DOMContentLoaded', showUserName);
