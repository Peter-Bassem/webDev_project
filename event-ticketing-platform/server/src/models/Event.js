const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: [true, "Event title is required"], trim: true },
    description: { type: String, required: [true, "Event description is required"] },
    category: { type: String, enum: ["Music", "Tech", "Sports", "Arts", "Business", "Other"], default: "Other", index: true },
    dateTime: { type: Date, required: [true, "Event date and time are required"], index: true },
    venue: { type: String, required: [true, "Event venue is required"], trim: true },
    imageUrl: { type: String, default: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800" },
    status: { type: String, enum: ["active", "cancelled"], default: "active", index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
