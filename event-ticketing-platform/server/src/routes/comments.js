const express = require("express");
const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Event = require("../models/Event");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/:eventId", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.eventId)) {
      return res.status(404).json({ message: "Event not found" });
    }
    const comments = await Comment.find({ eventId: req.params.eventId })
      .populate("attendeeId", "name")
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/:eventId", authenticate, requireRole("attendee"), async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.eventId)) {
      return res.status(404).json({ message: "Event not found" });
    }
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const rating = Number(req.body.rating);
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be a whole number between 1 and 5" });
    }
    if (!text) {
      return res.status(400).json({ message: "Comment text is required" });
    }

    const comment = await Comment.create({
      eventId: event._id,
      attendeeId: req.user._id,
      rating,
      text,
    });
    const populated = await comment.populate("attendeeId", "name");
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
