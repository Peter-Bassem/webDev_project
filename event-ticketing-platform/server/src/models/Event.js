const mongoose = require("mongoose");

// Default picture for each category, used when the organizer leaves Image URL empty
const CATEGORY_IMAGES = {
  Music: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800",
  Tech: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
  Sports: "https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800",
  Arts: "https://images.unsplash.com/photo-1518998053901-5348d3961a04?w=800",
  Business: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800",
  Other: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800",
};
const categoryImage = (category) => CATEGORY_IMAGES[category] || CATEGORY_IMAGES.Other;

const eventSchema = new mongoose.Schema(
  {
    organizerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: [true, "Event title is required"], trim: true },
    description: { type: String, required: [true, "Event description is required"] },
    category: { type: String, enum: ["Music", "Tech", "Sports", "Arts", "Business", "Other"], default: "Other", index: true },
    dateTime: { type: Date, required: [true, "Event date and time are required"], index: true },
    venue: { type: String, required: [true, "Event venue is required"], trim: true },
    imageUrl: {
      type: String,
      default: function () {
        return categoryImage(this.category);
      },
    },
    status: { type: String, enum: ["active", "cancelled"], default: "active", index: true },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);
Event.categoryImage = categoryImage;

module.exports = Event;
