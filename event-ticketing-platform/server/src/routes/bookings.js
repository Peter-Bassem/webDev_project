const express = require("express");
const Booking = require("../models/Booking");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/mine", authenticate, requireRole("attendee"), async (req, res) => {
  try {
    const bookings = await Booking.find({ attendeeId: req.user._id })
      .populate("eventId", "title dateTime venue status imageUrl")
      .populate("ticketTypeId", "name price")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/event/:eventId", authenticate, requireRole("organizer"), async (req, res) => {
  try {
    const bookings = await Booking.find({ eventId: req.params.eventId })
      .populate("attendeeId", "name email")
      .populate("ticketTypeId", "name price")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// TODO (Member D): POST /api/bookings (atomic capacity check + booking creation)
// TODO (Member D): PATCH /api/bookings/:id/cancel (restore ticket availability)
// TODO (Member E): PATCH /api/bookings/:id/check-in (mark ticket as checked_in once)

module.exports = router;
