require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");

const User = require("../models/User");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");
const Booking = require("../models/Booking");
const Comment = require("../models/Comment");
const Flag = require("../models/Flag");

const seed = async () => {
  await connectDB();

  console.log("Clearing existing database collections...");
  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    TicketType.deleteMany({}),
    Booking.deleteMany({}),
    Comment.deleteMany({}),
    Flag.deleteMany({}),
  ]);

  const passwordHash = await bcrypt.hash("Password123!", 10);

  console.log("Seeding sample users (organizers & attendees)...");
  const [sarah, marcus, john, maya, david] = await User.create([
    { name: "Sarah Jenkins", email: "sarah@events.com", passwordHash, role: "organizer" },
    { name: "Marcus Vance", email: "marcus@events.com", passwordHash, role: "organizer" },
    { name: "John Ashraf", email: "john@attendee.com", passwordHash, role: "attendee" },
    { name: "Maya Lin", email: "maya@attendee.com", passwordHash, role: "attendee" },
    { name: "David Kim", email: "david@attendee.com", passwordHash, role: "attendee" },
  ]);

  console.log("Seeding sample events...");
  const now = new Date();
  const daysFromNow = (d) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  const [techSummit, jazzNight, marathon, artExpo, cancelledFest] = await Event.create([
    {
      organizerId: sarah._id,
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
      organizerId: sarah._id,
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
      organizerId: marcus._id,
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
      organizerId: marcus._id,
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
      organizerId: marcus._id,
      title: "Red Sea Indie Rock Weekender",
      description: "Three-day coastal music showcase (Cancelled due to venue permit rescheduling).",
      category: "Music",
      dateTime: daysFromNow(10),
      venue: "El Gouna Arena",
      imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
      status: "cancelled",
    },
  ]);

  console.log("Seeding ticket types...");
  const [techGen, techVip, jazzGen, jazzVip, run10k, runHalf, artStd, festGen] = await TicketType.create([
    { eventId: techSummit._id, name: "General Admission", price: 25, totalQuantity: 100, remainingQuantity: 96 },
    { eventId: techSummit._id, name: "VIP Workshop Pass", price: 85, totalQuantity: 20, remainingQuantity: 18 },
    { eventId: jazzNight._id, name: "Standard Lawn", price: 30, totalQuantity: 60, remainingQuantity: 58 },
    { eventId: jazzNight._id, name: "Front Table VIP", price: 75, totalQuantity: 5, remainingQuantity: 3 },
    { eventId: marathon._id, name: "10K Runner Entry", price: 20, totalQuantity: 150, remainingQuantity: 149 },
    { eventId: marathon._id, name: "Half-Marathon Entry", price: 35, totalQuantity: 100, remainingQuantity: 100 },
    { eventId: artExpo._id, name: "Timed Entry Ticket", price: 15, totalQuantity: 80, remainingQuantity: 80 },
    { eventId: cancelledFest._id, name: "Weekend Pass", price: 60, totalQuantity: 200, remainingQuantity: 200 },
  ]);

  console.log("Seeding sample bookings...");
  await Booking.create([
    { eventId: techSummit._id, ticketTypeId: techGen._id, attendeeId: john._id, quantity: 2, totalPrice: 50, ticketCode: "TKT-TECH1001", status: "confirmed" },
    { eventId: techSummit._id, ticketTypeId: techVip._id, attendeeId: maya._id, quantity: 2, totalPrice: 170, ticketCode: "TKT-TECH1002", status: "checked_in", checkedInAt: new Date() },
    { eventId: jazzNight._id, ticketTypeId: jazzVip._id, attendeeId: john._id, quantity: 2, totalPrice: 150, ticketCode: "TKT-JAZZ2001", status: "confirmed" },
    { eventId: jazzNight._id, ticketTypeId: jazzGen._id, attendeeId: david._id, quantity: 2, totalPrice: 60, ticketCode: "TKT-JAZZ2002", status: "confirmed" },
    { eventId: marathon._id, ticketTypeId: run10k._id, attendeeId: maya._id, quantity: 1, totalPrice: 20, ticketCode: "TKT-RUN3001", status: "cancelled" },
  ]);

  console.log("Seeding sample comments & ratings...");
  await Comment.create([
    { eventId: techSummit._id, attendeeId: john._id, rating: 5, text: "Incredible speaker lineup! The hands-on AI workshop alone is worth the ticket price." },
    { eventId: techSummit._id, attendeeId: maya._id, rating: 4, text: "Great organization and venue. Hoping for more seating in the main auditorium this year." },
    { eventId: techSummit._id, attendeeId: david._id, rating: 5, text: "Best developer networking event in Cairo—smooth check-in and awesome community." },
    { eventId: jazzNight._id, attendeeId: david._id, rating: 5, text: "The sunset acoustics by the river were unforgettable last season!" },
  ]);

  console.log("Seeding sample flags...");
  await Flag.create([
    { eventId: cancelledFest._id, reporterId: john._id, targetUserId: marcus._id, targetRole: "organizer", reason: "Event was cancelled 48 hours prior without advance notice to ticket holders.", status: "open" },
    { eventId: jazzNight._id, reporterId: sarah._id, targetUserId: david._id, targetRole: "attendee", reason: "Reserved front-row VIP seats and did not show up without cancelling.", status: "open" },
  ]);

  console.log("Database seeded successfully!");
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
