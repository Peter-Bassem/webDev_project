const express = require("express");
const Flag = require("../models/Flag");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  try {
    const flags = await Flag.find()
      .populate("eventId", "title")
      .populate("reporterId", "name email role")
      .populate("targetUserId", "name email role")
      .sort({ createdAt: -1 });
    res.json(flags);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// TODO (Member E): POST /api/flags (create flag against attendee or organizer)

module.exports = router;
