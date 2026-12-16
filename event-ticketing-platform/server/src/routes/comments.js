const express = require("express");
const Comment = require("../models/Comment");
const { authenticate, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get("/:eventId", async (req, res) => {
  try {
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
    const { rating, text } = req.body;
    const comment = await Comment.create({
      eventId: req.params.eventId,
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
