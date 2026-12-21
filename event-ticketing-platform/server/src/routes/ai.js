// =========================================================
// AI Integration Feature (10% Course Requirement)
// POST /api/ai/events/:eventId/summarize-comments
// Summarizes an event's attendee comments using Google Gemini.
// =========================================================
const express = require("express");
const mongoose = require("mongoose");
const Comment = require("../models/Comment");
const Event = require("../models/Event");

const router = express.Router();

router.post("/events/:eventId/summarize-comments", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.eventId)) {
      return res.status(404).json({ message: "Event not found" });
    }

    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const comments = await Comment.find({ eventId: event._id });
    if (comments.length === 0) {
      return res.json({
        summary: "No attendee comments yet to summarize for this event.",
        commentCount: 0,
        averageRating: 0,
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ message: "GEMINI_API_KEY is not configured in server/.env" });
    }

    const avgRating = (
      comments.reduce((sum, c) => sum + c.rating, 0) / comments.length
    ).toFixed(1);

    const prompt =
      `Summarize the following ${comments.length} attendee reviews (average rating ${avgRating}/5) ` +
      `for the event "${event.title}" in 2-3 short, friendly sentences:\n` +
      comments.map((c) => `- (${c.rating}/5) ${c.text}`).join("\n");

    const geminiUrl =
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });

    if (!response.ok) {
      return res.status(502).json({ message: "Could not get summary from Gemini AI right now." });
    }

    const data = await response.json();
    const summary = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    if (!summary) {
      return res.status(502).json({ message: "Gemini returned an empty summary." });
    }

    res.json({
      summary,
      commentCount: comments.length,
      averageRating: Number(avgRating),
      source: "gemini",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
