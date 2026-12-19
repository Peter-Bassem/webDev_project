const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    attendeeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: [true, "Comment text is required"], trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Comment", commentSchema);
