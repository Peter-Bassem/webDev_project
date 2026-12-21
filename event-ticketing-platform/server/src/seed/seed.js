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
  const [sarah, marcus, john, maya, david, nour, karim] = await User.create([
    { name: "Sarah Jenkins", email: "sarah@events.com", passwordHash, role: "organizer" },
    { name: "Marcus Vance", email: "marcus@events.com", passwordHash, role: "organizer" },
    { name: "John Ashraf", email: "john@attendee.com", passwordHash, role: "attendee" },
    { name: "Maya Lin", email: "maya@attendee.com", passwordHash, role: "attendee" },
    { name: "David Kim", email: "david@attendee.com", passwordHash, role: "attendee" },
    { name: "Nour Hassan", email: "nour@attendee.com", passwordHash, role: "attendee" },
    { name: "Karim Adel", email: "karim@attendee.com", passwordHash, role: "attendee" },
  ]);

  console.log("Seeding sample events (all 6 categories + shared dates for filtering)...");
  const now = new Date();
  const daysFromNow = (d, hour = 18) => {
    const dt = new Date(now.getTime() + d * 24 * 60 * 60 * 1000);
    dt.setHours(hour, 0, 0, 0);
    return dt;
  };

  const [
    techSummit,
    streetMarket,
    startupForum,
    jazzNight,
    mernBootcamp,
    operaNight,
    marathon,
    productSummit,
    artExpo,
    novemberFest,
    cancelledFest,
  ] = await Event.create([
    {
      organizerId: sarah._id,
      title: "Cairo AI & Cloud Developer Summit 2026",
      description:
        "A full-day developer conference covering distributed systems, generative AI workflows, and modern full-stack engineering with hands-on workshops.",
      category: "Tech",
      dateTime: daysFromNow(7, 10),
      venue: "Greek Campus, Downtown Cairo",
      imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=900",
      status: "active",
    },
    {
      organizerId: marcus._id,
      title: "Zamalek Weekend Street Food & Craft Market",
      description:
        "Over 40 local street-food chefs, handmade pottery stalls, live acoustic sets, and family-friendly picnic lawns.",
      category: "Other",
      dateTime: daysFromNow(9, 14),
      venue: "Aquarium Grotto Garden, Zamalek",
      imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900",
      status: "active",
    },
    {
      organizerId: sarah._id,
      title: "MENA Startup Founders & Pitch Forum",
      description:
        "Early-stage founders pitch live to regional angel investors, followed by roundtables on fundraising, hiring, and product-market fit.",
      category: "Business",
      dateTime: daysFromNow(12, 11),
      venue: "Smart Village Conference Center",
      imageUrl: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=900",
      status: "active",
    },
    {
      organizerId: sarah._id,
      title: "Nile Sunset Jazz & Acoustic Sessions",
      description:
        "An intimate evening of live jazz quartets, neo-soul ensembles, and local culinary pop-ups overlooking the Nile.",
      category: "Music",
      dateTime: daysFromNow(14, 19),
      venue: "Zamalek Riverside Terrace",
      imageUrl: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=900",
      status: "active",
    },
    {
      organizerId: marcus._id,
      title: "Full-Stack MERN & React Live Bootcamp",
      description:
        "Build and deploy a production MERN web app in one afternoon with live code reviews, MongoDB indexing tips, and React Q&A.",
      category: "Tech",
      dateTime: daysFromNow(14, 13), // Same day as Jazz Night to demonstrate combined Date + Category filters
      venue: "AUC Tahrir Cultural Center",
      imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=900",
      status: "active",
    },
    {
      organizerId: sarah._id,
      title: "Cairo Opera Symphony Night",
      description:
        "A gala orchestral performance featuring classical film scores and contemporary Egyptian symphonic compositions.",
      category: "Music",
      dateTime: daysFromNow(18, 20),
      venue: "Cairo Opera House Main Hall",
      imageUrl: "https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=900",
      status: "active",
    },
    {
      organizerId: marcus._id,
      title: "Pyramids Half-Marathon & 10K Fun Run",
      description:
        "Run along a scenic closed-road route with hydration stations, finisher medals, and post-race recovery lounges.",
      category: "Sports",
      dateTime: daysFromNow(21, 7),
      venue: "Giza Plateau Gate",
      imageUrl: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=900",
      status: "active",
    },
    {
      organizerId: marcus._id,
      title: "Product Design & Growth Leadership Summit",
      description:
        "Case studies from product leads on UX research, analytics-driven growth, and scaling design systems across web and mobile.",
      category: "Business",
      dateTime: daysFromNow(25, 10),
      venue: "New Cairo Business District Hub",
      imageUrl: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=900",
      status: "active",
    },
    {
      organizerId: marcus._id,
      title: "Contemporary Digital Arts & Light Exhibition",
      description:
        "Interactive projection mapping, generative installations, and artist Q&A panels curated from across the MENA region.",
      category: "Arts",
      dateTime: daysFromNow(30, 17),
      venue: "Manasterly Palace Gardens",
      imageUrl: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=900",
      status: "active",
    },
    {
      organizerId: sarah._id,
      title: "Cairo Autumn Film & Indie Music Festival",
      description:
        "Outdoor indie cinema screenings, director Q&As, and live acoustic sets under the November night sky.",
      category: "Arts",
      dateTime: new Date("2027-11-15T18:00:00.000Z"),
      venue: "Al-Azhar Park Amphitheater",
      imageUrl: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900",
      status: "active",
    },
    {
      organizerId: marcus._id,
      title: "Red Sea Indie Rock Weekender",
      description: "Three-day coastal music showcase (Cancelled due to venue permit rescheduling).",
      category: "Music",
      dateTime: daysFromNow(10, 18),
      venue: "El Gouna Arena",
      imageUrl: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
      status: "cancelled",
    },
  ]);

  console.log("Seeding ticket types (including Free, Low-Stock, and Sold-Out tiers)...");
  const [
    techGen,
    techVip,
    marketEntry,
    marketTasting,
    startupStd,
    startupInvestor,
    jazzGen,
    jazzVip,
    mernSeat,
    operaBalcony,
    operaBox,
    run10k,
    runHalf,
    productPass,
    artFreeStudent,
    artStd,
    festGen,
  ] = await TicketType.create([
    { eventId: techSummit._id, name: "General Admission", price: 25, totalQuantity: 100, remainingQuantity: 96 },
    { eventId: techSummit._id, name: "VIP Workshop Pass", price: 85, totalQuantity: 20, remainingQuantity: 18 },
    { eventId: streetMarket._id, name: "General Entry", price: 10, totalQuantity: 300, remainingQuantity: 295 },
    { eventId: streetMarket._id, name: "Chef Tasting Pass", price: 45, totalQuantity: 40, remainingQuantity: 38 },
    { eventId: startupForum._id, name: "Founder Pass", price: 40, totalQuantity: 80, remainingQuantity: 77 },
    { eventId: startupForum._id, name: "Investor Lounge", price: 120, totalQuantity: 15, remainingQuantity: 2 },
    { eventId: jazzNight._id, name: "Standard Lawn", price: 30, totalQuantity: 60, remainingQuantity: 58 },
    { eventId: jazzNight._id, name: "Front Table VIP", price: 75, totalQuantity: 5, remainingQuantity: 3 },
    { eventId: mernBootcamp._id, name: "Hands-On Lab Seat", price: 20, totalQuantity: 35, remainingQuantity: 32 },
    { eventId: operaNight._id, name: "Balcony Seat", price: 50, totalQuantity: 80, remainingQuantity: 42 },
    { eventId: operaNight._id, name: "Royal Box (Sold Out)", price: 150, totalQuantity: 10, remainingQuantity: 0 },
    { eventId: marathon._id, name: "10K Runner Entry", price: 20, totalQuantity: 150, remainingQuantity: 149 },
    { eventId: marathon._id, name: "Half-Marathon Entry", price: 35, totalQuantity: 100, remainingQuantity: 100 },
    { eventId: productSummit._id, name: "Full Conference Pass", price: 60, totalQuantity: 90, remainingQuantity: 88 },
    { eventId: artExpo._id, name: "Student Free Entry", price: 0, totalQuantity: 50, remainingQuantity: 50 },
    { eventId: artExpo._id, name: "Timed Entry Ticket", price: 15, totalQuantity: 80, remainingQuantity: 80 },
    { eventId: novemberFest._id, name: "Festival Day Pass", price: 35, totalQuantity: 120, remainingQuantity: 120 },
    { eventId: novemberFest._id, name: "VIP Lounge Pass", price: 90, totalQuantity: 20, remainingQuantity: 20 },
    { eventId: cancelledFest._id, name: "Weekend Pass", price: 60, totalQuantity: 200, remainingQuantity: 200 },
  ]);

  console.log("Seeding sample bookings (confirmed, checked_in, cancelled)...");
  await Booking.create([
    { eventId: techSummit._id, ticketTypeId: techGen._id, attendeeId: john._id, quantity: 2, totalPrice: 50, ticketCode: "TKT-TECH1001", status: "confirmed" },
    { eventId: techSummit._id, ticketTypeId: techVip._id, attendeeId: maya._id, quantity: 2, totalPrice: 170, ticketCode: "TKT-TECH1002", status: "checked_in", checkedInAt: new Date() },
    { eventId: techSummit._id, ticketTypeId: techGen._id, attendeeId: nour._id, quantity: 2, totalPrice: 50, ticketCode: "TKT-TECH1003", status: "confirmed" },
    { eventId: jazzNight._id, ticketTypeId: jazzVip._id, attendeeId: john._id, quantity: 2, totalPrice: 150, ticketCode: "TKT-JAZZ2001", status: "confirmed" },
    { eventId: jazzNight._id, ticketTypeId: jazzGen._id, attendeeId: david._id, quantity: 2, totalPrice: 60, ticketCode: "TKT-JAZZ2002", status: "confirmed" },
    { eventId: startupForum._id, ticketTypeId: startupStd._id, attendeeId: john._id, quantity: 1, totalPrice: 40, ticketCode: "TKT-BIZ4001", status: "checked_in", checkedInAt: new Date() },
    { eventId: startupForum._id, ticketTypeId: startupStd._id, attendeeId: karim._id, quantity: 2, totalPrice: 80, ticketCode: "TKT-BIZ4002", status: "confirmed" },
    { eventId: mernBootcamp._id, ticketTypeId: mernSeat._id, attendeeId: nour._id, quantity: 3, totalPrice: 60, ticketCode: "TKT-MERN5001", status: "confirmed" },
    { eventId: marathon._id, ticketTypeId: run10k._id, attendeeId: maya._id, quantity: 1, totalPrice: 20, ticketCode: "TKT-RUN3001", status: "cancelled" },
    { eventId: streetMarket._id, ticketTypeId: marketEntry._id, attendeeId: john._id, quantity: 2, totalPrice: 20, ticketCode: "TKT-FOOD6001", status: "cancelled" },
  ]);

  console.log("Seeding rich attendee comments & ratings for AI Summary demos...");
  await Comment.create([
    // Cairo AI & Cloud Developer Summit (6 diverse reviews -> great for Gemini AI summary!)
    { eventId: techSummit._id, attendeeId: john._id, rating: 5, text: "Incredible speaker lineup! The hands-on AI workshop alone is worth the ticket price." },
    { eventId: techSummit._id, attendeeId: maya._id, rating: 4, text: "Great organization and venue. Hoping for more seating in the main auditorium next year." },
    { eventId: techSummit._id, attendeeId: david._id, rating: 5, text: "Best developer networking event in Cairo—smooth QR check-in and awesome engineering community." },
    { eventId: techSummit._id, attendeeId: nour._id, rating: 3, text: "The talks were super informative, but the Wi-Fi dropped a few times during the live coding lab and coffee lines were long." },
    { eventId: techSummit._id, attendeeId: karim._id, rating: 5, text: "Loved the distributed systems track and the practical demos. Met three potential teammates during lunch!" },
    { eventId: techSummit._id, attendeeId: maya._id, rating: 4, text: "Parking around Downtown Cairo was a bit tight, so arrive early—otherwise a top-tier tech conference." },

    // Nile Sunset Jazz (5 reviews)
    { eventId: jazzNight._id, attendeeId: david._id, rating: 5, text: "The sunset acoustics by the river were unforgettable! Magical atmosphere." },
    { eventId: jazzNight._id, attendeeId: nour._id, rating: 5, text: "Front table VIP view of the Nile was worth every dollar, and the live quartet was phenomenal." },
    { eventId: jazzNight._id, attendeeId: karim._id, rating: 4, text: "Loved the music and the food pop-ups, though the entrance queue took about 15 minutes." },
    { eventId: jazzNight._id, attendeeId: john._id, rating: 5, text: "Super relaxing evening vibe. Sound quality was crystal clear even from the standard lawn." },
    { eventId: jazzNight._id, attendeeId: maya._id, rating: 3, text: "Great bands, but VIP tables sold out super fast and drinks were slightly pricey." },

    // MENA Startup Founders Forum (4 mixed reviews -> shows Gemini summarizing mixed feedback)
    { eventId: startupForum._id, attendeeId: john._id, rating: 5, text: "Direct feedback from regional angel investors was super actionable for our startup pitch." },
    { eventId: startupForum._id, attendeeId: karim._id, rating: 4, text: "Strong panels on fundraising and hiring. Networking lounge had great energy." },
    { eventId: startupForum._id, attendeeId: nour._id, rating: 2, text: "The afternoon schedule ran 40 minutes late and we ran out of time for audience Q&A." },
    { eventId: startupForum._id, attendeeId: david._id, rating: 4, text: "Very helpful founder roundtables—would love clearer signage between the breakout rooms." },

    // Full-Stack MERN Bootcamp (3 reviews)
    { eventId: mernBootcamp._id, attendeeId: nour._id, rating: 5, text: "Beginner-friendly explanations of Express, MongoDB, and React! Built my first full API." },
    { eventId: mernBootcamp._id, attendeeId: karim._id, rating: 5, text: "The section on atomic database updates and preventing race conditions was super clear." },
    { eventId: mernBootcamp._id, attendeeId: maya._id, rating: 4, text: "Fast-paced afternoon—bring your laptop fully charged because power outlets were limited." },

    // Pyramids Half-Marathon (3 reviews)
    { eventId: marathon._id, attendeeId: david._id, rating: 5, text: "Running past the Pyramids at sunrise is a bucket-list experience! Well-stocked water stations." },
    { eventId: marathon._id, attendeeId: maya._id, rating: 4, text: "Awesome finisher medals and cheering crowd. Just plan extra time for morning security entry." },
    { eventId: marathon._id, attendeeId: john._id, rating: 5, text: "Super organized pacing groups and clear route markers all the way to the finish line." },

    // Contemporary Digital Arts Exhibition (2 reviews)
    { eventId: artExpo._id, attendeeId: nour._id, rating: 5, text: "The interactive light projections in the palace gardens were breathtaking—and free for students!" },
    { eventId: artExpo._id, attendeeId: david._id, rating: 4, text: "Creative installations and friendly curators. Go after sunset for the best visual effect." },
  ]);

  console.log("Seeding sample flags...");
  await Flag.create([
    { eventId: cancelledFest._id, reporterId: john._id, targetUserId: marcus._id, targetRole: "organizer", reason: "Event was cancelled 48 hours prior without advance notice to ticket holders.", status: "open" },
    { eventId: jazzNight._id, reporterId: sarah._id, targetUserId: david._id, targetRole: "attendee", reason: "Reserved front-row VIP seats and did not show up without cancelling.", status: "open" },
    { eventId: techSummit._id, reporterId: sarah._id, targetUserId: nour._id, targetRole: "attendee", reason: "Booked two workshop seats and did not attend.", status: "open" },
  ]);

  console.log("Database seeded successfully with 10 events, 17 ticket tiers, 10 bookings, and 23 comments!");
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
