const mongoose = require("mongoose");

const ticketTypeSchema = new mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
    name: { type: String, required: [true, "Ticket type name is required"], trim: true },
    price: { type: Number, required: [true, "Ticket price is required"], min: 0 },
    totalQuantity: { type: Number, required: [true, "Total quantity is required"], min: 1 },
    remainingQuantity: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TicketType", ticketTypeSchema);
