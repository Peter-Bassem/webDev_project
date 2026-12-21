const express = require("express");
const mongoose = require("mongoose");
const Event = require("../models/Event");
const TicketType = require("../models/TicketType");
const Comment = require("../models/Comment");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res) => {
  try {
    const { search, category, date } = req.query;
    const now = new Date();
    const filter = { status: "active", dateTime: { $gte: now } };

    if (typeof search === "string" && search.trim()) {
      // \b = match at the start of a word, so "art" finds "Arts" but not "Startup"
      filter.title = { $regex: "\\b" + escapeRegex(search.trim()), $options: "i" };
    }
    if (typeof category === "string" && category && category !== "All") {
      filter.category = category;
    }
    if (typeof date === "string" && date) {
      const start = new Date(`${date}T00:00:00`);
      if (!isNaN(start.getTime())) {
        const end = new Date(start);
        end.setDate(end.getDate() + 1);
        filter.dateTime = { $gte: start > now ? start : now, $lt: end };
      }
    }

    const events = await Event.find(filter).populate("organizerId", "name email").sort({ dateTime: 1 }).lean();
    const ticketTypes = await TicketType.find({ eventId: { $in: events.map((e) => e._id) } }).lean();

    const enriched = events.map((ev) => {
      const tiers = ticketTypes.filter((t) => String(t.eventId) === String(ev._id));
      const startingPrice = tiers.length > 0 ? Math.min(...tiers.map((t) => t.price)) : 0;
      return { ...ev, ticketTypes: tiers, startingPrice };
    });
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/mine", authenticate, requireRole("organizer"), async (req, res) => {
  try {
    const events = await Event.find({ organizerId: req.user._id }).sort({ createdAt: -1 }).lean();
    const ticketTypes = await TicketType.find({ eventId: { $in: events.map((e) => e._id) } }).lean();
    res.json(
      events.map((ev) => ({
        ...ev,
        ticketTypes: ticketTypes.filter((t) => String(t.eventId) === String(ev._id)),
      }))
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Event not found" });
    }
    const event = await Event.findById(req.params.id).populate("organizerId", "name email").lean();
    if (!event) return res.status(404).json({ message: "Event not found" });

    const ticketTypes = await TicketType.find({ eventId: event._id }).lean();
    const comments = await Comment.find({ eventId: event._id })
      .populate("attendeeId", "name")
      .sort({ createdAt: -1 })
      .lean();
    const averageRating =
      comments.length > 0 ? Number((comments.reduce((acc, c) => acc + c.rating, 0) / comments.length).toFixed(1)) : 0;

    res.json({ ...event, ticketTypes, comments, averageRating });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", authenticate, requireRole("organizer"), async (req, res) => {
  try {
    const { title, description, category, dateTime, venue, imageUrl, ticketTypes } = req.body;
    if (dateTime && new Date(dateTime) <= new Date()) {
      return res.status(400).json({ message: "Event date and time must be in the future" });
    }
    const event = await Event.create({
      organizerId: req.user._id,
      title,
      description,
      category,
      dateTime,
      venue,
      imageUrl,
    });

    let createdTiers = [];
    if (Array.isArray(ticketTypes) && ticketTypes.length > 0) {
      createdTiers = await TicketType.insertMany(
        ticketTypes.map((t) => ({
          eventId: event._id,
          name: t.name,
          price: Number(t.price),
          totalQuantity: Number(t.totalQuantity),
          remainingQuantity: Number(t.totalQuantity),
        }))
      );
    }
    res.status(201).json({ ...event.toObject(), ticketTypes: createdTiers });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.patch("/:id", authenticate, requireRole("organizer"), async (req, res) => {
  try {
    if (req.body.dateTime && new Date(req.body.dateTime) <= new Date()) {
      return res.status(400).json({ message: "Event date and time must be in the future" });
    }
    // Image URL cleared on edit -> use the picture for the event's category
    if (req.body.imageUrl === "") {
      req.body.imageUrl = Event.categoryImage(req.body.category);
    }
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, organizerId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!event) return res.status(404).json({ message: "Event not found or unauthorized" });
    res.json(event);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
