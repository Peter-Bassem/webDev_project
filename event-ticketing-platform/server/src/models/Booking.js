const mongoose = require("mongoose");
const crypto = require("crypto");

const bookingSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    ticketTypeId: { type: mongoose.Schema.Types.ObjectId, ref: "TicketType", required: true },
    attendeeId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    quantity: { type: Number, required: true, min: 1 },
    totalPrice: { type: Number, required: true, min: 0 },
    ticketCode: {
      type: String,
      unique: true,
      required: true,
      default: () => "TKT-" + crypto.randomBytes(4).toString("hex").toUpperCase(),
    },
    status: { type: String, enum: ["confirmed", "cancelled", "checked_in"], default: "confirmed" },
    checkedInAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
