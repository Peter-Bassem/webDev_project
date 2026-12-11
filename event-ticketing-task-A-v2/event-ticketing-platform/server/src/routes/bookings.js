const express = require("express");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Event = require("../models/Event");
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
    if (!mongoose.isValidObjectId(req.params.eventId)) {
      return res.status(400).json({ message: "Invalid event id" });
    }
    const event = await Event.findById(req.params.eventId).select("organizerId");
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (String(event.organizerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only view attendees of your own events" });
    }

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
// Member E: PATCH /api/bookings/:id/check-in (mark ticket as checked_in once)
router.patch("/:id/check-in", authenticate, requireRole("organizer"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid booking id" });
    }

    const booking = await Booking.findById(req.params.id).populate("eventId", "organizerId");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (String(booking.eventId?.organizerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only check in attendees for your own events" });
    }
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Cannot check in a cancelled booking" });
    }
    if (booking.status === "checked_in") {
      return res.status(409).json({ message: "Ticket already checked in" });
    }

    // Atomic update: only succeeds while the booking is still "confirmed",
    // so two simultaneous check-in requests can never both succeed.
    const updated = await Booking.findOneAndUpdate(
      { _id: booking._id, status: "confirmed" },
      { $set: { status: "checked_in", checkedInAt: new Date() } },
      { new: true }
    )
      .populate("attendeeId", "name email")
      .populate("ticketTypeId", "name price");

    if (!updated) return res.status(409).json({ message: "Ticket already checked in" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
