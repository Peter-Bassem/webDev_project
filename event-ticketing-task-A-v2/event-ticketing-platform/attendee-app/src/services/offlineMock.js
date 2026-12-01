// Offline Mock Fallback for frontend-only testing when the backend server
// (http://localhost:5000) is not running yet.
// When the Express + MongoDB backend IS running, this file is never triggered.

const STORAGE_KEYS = {
  events: "mock_eh_events_v1",
  ticketTypes: "mock_eh_ticket_types_v1",
  bookings: "mock_eh_bookings_v1",
};

const MOCK_ATTENDEE = {
  _id: "u_john",
  name: "John Ashraf",
  email: "john@attendee.com",
  role: "attendee",
};

const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000).toISOString();

function initMockStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.events)) {
    const events = [
      {
        _id: "ev_tech",
        organizerId: { _id: "u_sarah", name: "Sarah Jenkins", email: "sarah@events.com" },
        title: "Cairo AI & Cloud Developer Summit 2026",
        description:
          "A full-day developer conference covering distributed systems, generative AI workflows, and modern full-stack engineering with hands-on workshops.",
        category: "Tech",
        dateTime: daysFromNow(7),
        venue: "Greek Campus, Downtown Cairo",
        imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900",
        status: "active",
      },
      {
        _id: "ev_jazz",
        organizerId: { _id: "u_sarah", name: "Sarah Jenkins", email: "sarah@events.com" },
        title: "Nile Sunset Jazz & Acoustic Sessions",
        description:
          "An intimate evening of live jazz quartets, neo-soul ensembles, and local culinary pop-ups overlooking the Nile.",
        category: "Music",
        dateTime: daysFromNow(14),
        venue: "Zamalek Riverside Terrace",
        imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900",
        status: "active",
      },
      {
        _id: "ev_run",
        organizerId: { _id: "u_marcus", name: "Marcus Vance", email: "marcus@events.com" },
        title: "Pyramids Half-Marathon & 10K Fun Run",
        description:
          "Run along a scenic closed-road route with hydration stations, finisher medals, and post-race recovery lounges.",
        category: "Sports",
        dateTime: daysFromNow(21),
        venue: "Giza Plateau Gate",
        imageUrl: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=900",
        status: "active",
      },
      {
        _id: "ev_arts",
        organizerId: { _id: "u_marcus", name: "Marcus Vance", email: "marcus@events.com" },
        title: "Contemporary Digital Arts & Light Exhibition",
        description:
          "Interactive projection mapping, generative installations, and artist Q&A panels curated from across the MENA region.",
        category: "Arts",
        dateTime: daysFromNow(30),
        venue: "Manasterly Palace Gardens",
        imageUrl: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=900",
        status: "active",
      },
      {
        _id: "ev_cancelled",
        organizerId: { _id: "u_marcus", name: "Marcus Vance", email: "marcus@events.com" },
        title: "Red Sea Indie Rock Weekender",
        description: "Three-day coastal music showcase (Cancelled due to venue permit rescheduling).",
        category: "Music",
        dateTime: daysFromNow(10),
        venue: "El Gouna Arena",
        imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
        status: "cancelled",
      },
    ];

    const ticketTypes = [
      { _id: "tt_tech_gen", eventId: "ev_tech", name: "General Admission", price: 25, totalQuantity: 100, remainingQuantity: 96 },
      { _id: "tt_tech_vip", eventId: "ev_tech", name: "VIP Workshop Pass", price: 85, totalQuantity: 20, remainingQuantity: 18 },
      { _id: "tt_jazz_gen", eventId: "ev_jazz", name: "Standard Lawn", price: 30, totalQuantity: 60, remainingQuantity: 58 },
      { _id: "tt_jazz_vip", eventId: "ev_jazz", name: "Front Table VIP", price: 75, totalQuantity: 5, remainingQuantity: 3 },
      { _id: "tt_run_10k", eventId: "ev_run", name: "10K Runner Entry", price: 20, totalQuantity: 150, remainingQuantity: 149 },
      { _id: "tt_run_half", eventId: "ev_run", name: "Half-Marathon Entry", price: 35, totalQuantity: 100, remainingQuantity: 100 },
      { _id: "tt_arts_std", eventId: "ev_arts", name: "Timed Entry Ticket", price: 15, totalQuantity: 80, remainingQuantity: 80 },
      { _id: "tt_canc_gen", eventId: "ev_cancelled", name: "Weekend Pass", price: 60, totalQuantity: 200, remainingQuantity: 200 },
    ];

    const bookings = [
      {
        _id: "bk_seed_1",
        eventId: "ev_tech",
        ticketTypeId: "tt_tech_gen",
        attendeeId: "u_john",
        quantity: 2,
        totalPrice: 50,
        ticketCode: "TKT-TECH1001",
        status: "confirmed",
        createdAt: new Date().toISOString(),
      },
      {
        _id: "bk_seed_2",
        eventId: "ev_jazz",
        ticketTypeId: "tt_jazz_vip",
        attendeeId: "u_john",
        quantity: 2,
        totalPrice: 150,
        ticketCode: "TKT-JAZZ2001",
        status: "confirmed",
        createdAt: new Date().toISOString(),
      },
    ];

    localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
    localStorage.setItem(STORAGE_KEYS.ticketTypes, JSON.stringify(ticketTypes));
    localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
  }
}

const readJson = (key) => JSON.parse(localStorage.getItem(key) || "[]");
const writeJson = (key, val) => localStorage.setItem(key, JSON.stringify(val));

const ok = (data, status = 200) => Promise.resolve({ data, status });
const fail = (status, message) =>
  Promise.reject({ response: { status, data: { message } } });

function randomTicketCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "TKT-";
  for (let i = 0; i < 8; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export function handleOfflineMock(config) {
  initMockStorage();

  const method = (config.method || "get").toLowerCase();
  const rawUrl = config.url || "";
  const path = rawUrl.replace(/^https?:\/\/[^/]+\/api/, "").split("?")[0];
  const body =
    typeof config.data === "string"
      ? JSON.parse(config.data || "{}")
      : config.data || {};

  // Auth endpoints
  if (path === "/auth/me" && method === "get") {
    return ok({ user: MOCK_ATTENDEE });
  }
  if (
    (path === "/auth/login" || path === "/auth/dev-login" || path === "/auth/register") &&
    method === "post"
  ) {
    const user = body.name ? { ...MOCK_ATTENDEE, name: body.name, email: body.email } : MOCK_ATTENDEE;
    return ok({ token: "offline-mock-token", user });
  }

  // Events list
  if (path === "/events" && method === "get") {
    const events = readJson(STORAGE_KEYS.events).filter((e) => e.status === "active");
    const ticketTypes = readJson(STORAGE_KEYS.ticketTypes);
    const enriched = events.map((ev) => {
      const tiers = ticketTypes.filter((t) => t.eventId === ev._id);
      const startingPrice = tiers.length > 0 ? Math.min(...tiers.map((t) => t.price)) : 0;
      return { ...ev, ticketTypes: tiers, startingPrice };
    });
    return ok(enriched);
  }

  // Single event details
  const eventMatch = path.match(/^\/events\/([^/]+)$/);
  if (eventMatch && method === "get") {
    const ev = readJson(STORAGE_KEYS.events).find((e) => e._id === eventMatch[1]);
    if (!ev) return fail(404, "Event not found");
    const ticketTypes = readJson(STORAGE_KEYS.ticketTypes).filter((t) => t.eventId === ev._id);
    return ok({ ...ev, ticketTypes, comments: [], averageRating: 4.8 });
  }

  // Member D: GET /bookings/mine
  if (path === "/bookings/mine" && method === "get") {
    const events = readJson(STORAGE_KEYS.events);
    const ticketTypes = readJson(STORAGE_KEYS.ticketTypes);
    const bookings = readJson(STORAGE_KEYS.bookings)
      .filter((b) => b.attendeeId === MOCK_ATTENDEE._id)
      .reverse()
      .map((b) => ({
        ...b,
        eventId: events.find((e) => e._id === b.eventId) || null,
        ticketTypeId: ticketTypes.find((t) => t._id === b.ticketTypeId) || null,
      }));
    return ok(bookings);
  }

  // Member D: POST /bookings
  if (path === "/bookings" && method === "post") {
    const quantity = Number(body.quantity);
    const ticketTypes = readJson(STORAGE_KEYS.ticketTypes);
    const tier = ticketTypes.find((t) => t._id === body.ticketTypeId);
    if (!tier) return fail(404, "Ticket type not found");

    const events = readJson(STORAGE_KEYS.events);
    const ev = events.find((e) => e._id === tier.eventId);
    if (!ev || ev.status === "cancelled") {
      return fail(400, "This event is cancelled and cannot be booked");
    }
    if (new Date(ev.dateTime) < new Date()) {
      return fail(400, "This event has already taken place");
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return fail(400, "Quantity must be at least 1");
    }
    if (quantity > tier.remainingQuantity) {
      return fail(
        409,
        tier.remainingQuantity === 0
          ? "Sold out!"
          : `Sold out: only ${tier.remainingQuantity} ticket(s) left`
      );
    }

    tier.remainingQuantity -= quantity;
    writeJson(STORAGE_KEYS.ticketTypes, ticketTypes);

    const newBooking = {
      _id: "bk_" + Date.now(),
      eventId: ev._id,
      ticketTypeId: tier._id,
      attendeeId: MOCK_ATTENDEE._id,
      quantity,
      totalPrice: tier.price * quantity,
      ticketCode: randomTicketCode(),
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };
    const bookings = readJson(STORAGE_KEYS.bookings);
    bookings.push(newBooking);
    writeJson(STORAGE_KEYS.bookings, bookings);

    return ok(newBooking, 201);
  }

  // Member D: PATCH /bookings/:id/cancel
  const cancelMatch = path.match(/^\/bookings\/([^/]+)\/cancel$/);
  if (cancelMatch && method === "patch") {
    const bookings = readJson(STORAGE_KEYS.bookings);
    const booking = bookings.find(
      (b) => b._id === cancelMatch[1] && b.attendeeId === MOCK_ATTENDEE._id
    );
    if (!booking || booking.status !== "confirmed") {
      return fail(400, "Booking not found or cannot be cancelled");
    }

    booking.status = "cancelled";
    writeJson(STORAGE_KEYS.bookings, bookings);

    const ticketTypes = readJson(STORAGE_KEYS.ticketTypes);
    const tier = ticketTypes.find((t) => t._id === booking.ticketTypeId);
    if (tier) {
      tier.remainingQuantity += booking.quantity;
      writeJson(STORAGE_KEYS.ticketTypes, ticketTypes);
    }

    return ok(booking);
  }

  return fail(503, "Backend server is offline.");
}
