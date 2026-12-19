const express = require("express");
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");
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

// =========================================================
// Member D: POST /api/bookings (Book tickets + Atomic Capacity Rule)
// Body: { ticketTypeId, quantity }
// =========================================================
router.post("/", authenticate, requireRole("attendee"), async (req, res) => {
  try {
    const { ticketTypeId } = req.body;
    const quantity = Number(req.body.quantity);

    // Step 1: Validate input
    if (!mongoose.isValidObjectId(ticketTypeId)) {
      return res.status(400).json({ message: "Invalid ticket type id" });
    }
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be a whole number of at least 1" });
    }

    // Step 2: Check that the ticket tier and its event exist and can be booked
    const tier = await TicketType.findById(ticketTypeId);
    if (!tier) {
      return res.status(404).json({ message: "Ticket type not found" });
    }

    const event = await Event.findById(tier.eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.status === "cancelled") {
      return res.status(400).json({ message: "This event is cancelled and cannot be booked" });
    }
    if (new Date(event.dateTime) < new Date()) {
      return res.status(400).json({ message: "This event has already taken place" });
    }

    // Step 3: CAPACITY RULE — atomic check-and-decrease in ONE MongoDB operation.
    // Only succeeds if remainingQuantity >= quantity, so simultaneous requests
    // for the last tickets can never oversell.
    const updatedTier = await TicketType.findOneAndUpdate(
      { _id: ticketTypeId, remainingQuantity: { $gte: quantity } },
      { $inc: { remainingQuantity: -quantity } },
      { new: true }
    );

    if (!updatedTier) {
      const latestTier = await TicketType.findById(ticketTypeId);
      const left = latestTier ? latestTier.remainingQuantity : 0;
      const msg = left === 0 ? "Sold out!" : `Sold out: only ${left} ticket(s) left`;
      return res.status(409).json({ message: msg, remainingQuantity: left });
    }

    // Step 4: Create the booking (Booking model auto-generates unique ticketCode)
    try {
      const booking = await Booking.create({
        eventId: event._id,
        ticketTypeId: tier._id,
        attendeeId: req.user._id,
        quantity,
        totalPrice: tier.price * quantity,
      });
      res.status(201).json(booking);
    } catch (createErr) {
      // If saving the booking fails, return the reserved tickets back to availability
      await TicketType.updateOne(
        { _id: ticketTypeId },
        { $inc: { remainingQuantity: quantity } }
      );
      throw createErr;
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// =========================================================
// Member D: PATCH /api/bookings/:id/cancel (Cancel booking + Restore seats)
// =========================================================
router.patch("/:id/cancel", authenticate, requireRole("attendee"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid booking id" });
    }

    // Atomic update: only cancels if it belongs to this attendee AND is still "confirmed"
    // (prevents double-cancelling and prevents cancelling a checked-in ticket)
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, attendeeId: req.user._id, status: "confirmed" },
      { status: "cancelled" },
      { new: true }
    );

    if (!booking) {
      return res.status(400).json({ message: "Booking not found or cannot be cancelled" });
    }

    // Return the tickets back to remainingQuantity
    await TicketType.updateOne(
      { _id: booking.ticketTypeId },
      { $inc: { remainingQuantity: booking.quantity } }
    );

    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// =========================================================
// Bonus: PATCH /api/bookings/check-in-code (QR-Code Check-In)
// Body: { eventId, ticketCode }
// Looks up a booking by scanned QR ticketCode and atomically
// checks it in (prevents double check-in).
// =========================================================
router.patch("/check-in-code", authenticate, requireRole("organizer"), async (req, res) => {
  try {
    const { eventId } = req.body;
    const ticketCode = typeof req.body.ticketCode === "string" ? req.body.ticketCode.trim().toUpperCase() : "";

    if (!mongoose.isValidObjectId(eventId) || !ticketCode) {
      return res.status(400).json({ message: "Valid eventId and ticketCode are required" });
    }

    const event = await Event.findById(eventId).select("organizerId");
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (String(event.organizerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can only check in attendees for your own events" });
    }

    const booking = await Booking.findOne({ eventId, ticketCode });
    if (!booking) return res.status(404).json({ message: `No booking found with code ${ticketCode} for this event` });
    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Cannot check in a cancelled booking" });
    }
    if (booking.status === "checked_in") {
      return res.status(409).json({ message: "Ticket already checked in" });
    }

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
