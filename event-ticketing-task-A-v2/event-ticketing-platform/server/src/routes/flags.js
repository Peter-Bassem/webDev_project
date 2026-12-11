const express = require("express");
const Flag = require("../models/Flag");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

// Strict check: a 24-char hex string (mongoose.isValidObjectId also accepts numbers)
const isId = (v) => typeof v === "string" && /^[0-9a-fA-F]{24}$/.test(v);

// Member E: GET /api/flags — organizer sees flags raised on their own events
router.get("/", authenticate, requireRole("organizer"), async (req, res) => {
  try {
    const myEventIds = await Event.find({ organizerId: req.user._id }).distinct("_id");
    const filter = { eventId: { $in: myEventIds } };
    if (["attendee", "organizer"].includes(req.query.targetRole)) {
      filter.targetRole = req.query.targetRole;
    }

    const flags = await Flag.find(filter)
      .populate("eventId", "title dateTime")
      .populate("reporterId", "name email role")
      .populate("targetUserId", "name email role")
      .sort({ createdAt: -1 });
    res.json(flags);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Member E: POST /api/flags
//  - organizer → flags a no-show attendee of one of their events   body: { eventId, targetUserId, reason }
//  - attendee  → flags the organizer of an event they booked        body: { eventId, reason }
router.post("/", authenticate, async (req, res) => {
  try {
    const { eventId, targetUserId } = req.body;
    const reason = typeof req.body.reason === "string" ? req.body.reason.trim() : "";

    if (!isId(eventId)) {
      return res.status(400).json({ message: "A valid eventId is required" });
    }
    if (!reason) {
      return res.status(400).json({ message: "Reason for flagging is required" });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    let target;
    let targetRole;

    if (req.user.role === "organizer") {
      // Flag a no-show attendee
      if (String(event.organizerId) !== String(req.user._id)) {
        return res.status(403).json({ message: "You can only flag attendees of your own events" });
      }
      if (!isId(targetUserId)) {
        return res.status(400).json({ message: "A valid targetUserId is required" });
      }
      const bookings = await Booking.find({ eventId, attendeeId: targetUserId });
      if (bookings.length === 0) {
        return res.status(400).json({ message: "This attendee has no booking for this event" });
      }
      if (bookings.some((b) => b.status === "checked_in")) {
        return res.status(400).json({ message: "Attendee already checked in, so they are not a no-show" });
      }
      if (!bookings.some((b) => b.status === "confirmed")) {
        return res.status(400).json({ message: "Attendee has no active booking for this event" });
      }
      target = targetUserId;
      targetRole = "attendee";
    } else {
      // Attendee flags the event's organizer
      const hasBooking = await Booking.exists({ eventId, attendeeId: req.user._id });
      if (!hasBooking) {
        return res.status(403).json({ message: "Only attendees who booked this event can report its organizer" });
      }
      target = event.organizerId;
      targetRole = "organizer";
    }

    const duplicate = await Flag.exists({
      eventId,
      reporterId: req.user._id,
      targetUserId: target,
      status: "open",
    });
    if (duplicate) {
      return res.status(409).json({ message: "You already have an open flag for this user on this event" });
    }

    const flag = await Flag.create({
      eventId,
      reporterId: req.user._id,
      targetUserId: target,
      targetRole,
      reason,
    });
    res.status(201).json(flag);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
