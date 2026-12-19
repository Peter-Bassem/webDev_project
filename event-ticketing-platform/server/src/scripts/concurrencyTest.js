// =========================================================
// Member D (Stretch Task) — Concurrency Test Script
// Proves the Capacity Rule holds under simultaneous requests.
//
// How to run (server + MongoDB must be running):
//   Terminal 1: cd server && npm run dev
//   Terminal 2: cd server && npm run test:concurrency
// =========================================================
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");
const Booking = require("../models/Booking");

const BASE_URL = `http://localhost:${process.env.PORT || 5000}/api`;
const CAPACITY = 5;
const PARALLEL_REQUESTS = 50;

async function runConcurrencyTest() {
  await connectDB();

  // 1. Find a seeded organizer & get an attendee JWT token via dev-login
  const organizer = await User.findOne({ role: "organizer" });
  if (!organizer) {
    throw new Error('No seeded organizer found. Run "npm run seed" first.');
  }

  const loginRes = await fetch(`${BASE_URL}/auth/dev-login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ role: "attendee" }),
  });
  if (!loginRes.ok) {
    throw new Error("Could not log in via /api/auth/dev-login. Is the server running on port 5000?");
  }
  const { token } = await loginRes.json();

  // 2. Create a temporary event + ticket tier with only 5 tickets
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const testEvent = await Event.create({
    organizerId: organizer._id,
    title: "Concurrency Test Event",
    description: "Temporary event created by Member D's concurrency test script.",
    category: "Tech",
    dateTime: futureDate,
    venue: "Test Hall",
  });

  const testTier = await TicketType.create({
    eventId: testEvent._id,
    name: "Last 5 Seats",
    price: 20,
    totalQuantity: CAPACITY,
    remainingQuantity: CAPACITY,
  });

  console.log(`\nCreated test tier with ${CAPACITY} seats.`);
  console.log(`Sending ${PARALLEL_REQUESTS} simultaneous booking requests...\n`);

  // 3. Fire 50 requests AT THE EXACT SAME TIME using Promise.all
  const requests = [];
  for (let i = 0; i < PARALLEL_REQUESTS; i++) {
    const reqPromise = fetch(`${BASE_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ ticketTypeId: String(testTier._id), quantity: 1 }),
    }).then((res) => res.status);

    requests.push(reqPromise);
  }

  const statuses = await Promise.all(requests);

  // 4. Verify results
  const succeeded = statuses.filter((code) => code === 201).length;
  const soldOut = statuses.filter((code) => code === 409).length;
  const other = statuses.length - succeeded - soldOut;

  const updatedTier = await TicketType.findById(testTier._id);
  const bookingsInDb = await Booking.countDocuments({ ticketTypeId: testTier._id });

  console.log(`Succeeded (201):  ${succeeded}`);
  console.log(`Sold out  (409):  ${soldOut}`);
  console.log(`Other responses:  ${other}`);
  console.log(`Remaining in DB:  ${updatedTier.remainingQuantity}`);
  console.log(`Bookings in DB:   ${bookingsInDb}`);

  const passed =
    succeeded === CAPACITY &&
    soldOut === PARALLEL_REQUESTS - CAPACITY &&
    bookingsInDb === CAPACITY &&
    updatedTier.remainingQuantity === 0;

  console.log(
    passed
      ? "\n✅ PASSED — Capacity rule held under simultaneous requests!"
      : "\n❌ FAILED — Capacity rule was violated!"
  );

  // 5. Clean up temporary test documents
  await Booking.deleteMany({ ticketTypeId: testTier._id });
  await TicketType.deleteOne({ _id: testTier._id });
  await Event.deleteOne({ _id: testEvent._id });

  await mongoose.disconnect();
  process.exit(passed ? 0 : 1);
}

runConcurrencyTest().catch(async (err) => {
  console.error("Test error:", err.message);
  await mongoose.disconnect();
  process.exit(1);
});
