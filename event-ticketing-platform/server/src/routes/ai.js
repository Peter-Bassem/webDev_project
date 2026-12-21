// =========================================================
// AI Integration Feature (10% Course Requirement)
// POST /api/ai/events/:eventId/summarize-comments
// Option 1: Google Gemini API (gemini-3.5-flash-lite)
// Option 2: Built-in local fallback if Gemini is unavailable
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

    const avgRating = (
      comments.reduce((sum, c) => sum + c.rating, 0) / comments.length
    ).toFixed(1);

    // Option 1: Google Gemini API
    if (process.env.GEMINI_API_KEY) {
      try {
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

        if (response.ok) {
          const data = await response.json();
          const summary = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (summary) {
            return res.json({
              summary,
              commentCount: comments.length,
              averageRating: Number(avgRating),
              source: "gemini",
            });
          }
        }
      } catch (aiErr) {
        // Fall through to Option 2 local fallback below
      }
    }

    // Option 2: Built-in local fallback (if Gemini is missing, rate-limited, or offline)
    const positiveCount = comments.filter((c) => c.rating >= 4).length;
    const otherCount = comments.length - positiveCount;
    const highlights = comments
      .slice(0, 3)
      .map((c) => `"${c.text}"`)
      .join("; ");

    let sentiment = "mixed";
    if (Number(avgRating) >= 4.2) sentiment = "overwhelmingly positive";
    else if (Number(avgRating) >= 3.0) sentiment = "generally positive with some feedback";

    const fallbackSummary =
      `Based on ${comments.length} attendee review(s), feedback for "${event.title}" is ${sentiment} ` +
      `with an average rating of ${avgRating}/5 (${positiveCount} positive, ${otherCount} neutral/critical). ` +
      `Key takeaways: ${highlights}.`;

    res.json({
      summary: fallbackSummary,
      commentCount: comments.length,
      averageRating: Number(avgRating),
      source: "local-fallback",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
