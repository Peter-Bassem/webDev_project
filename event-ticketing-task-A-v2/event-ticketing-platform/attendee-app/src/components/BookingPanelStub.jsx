import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./BookingPanel.css";

// Member D — Ticket Booking Panel with Simulated Checkout
// Hosted inside EventDetails.jsx via:
// <BookingPanelStub event={event} ticketTypes={event.ticketTypes} onBookingSuccess={loadEvent} />
export default function BookingPanelStub({ event, ticketTypes = [], onBookingSuccess }) {
  const { user } = useAuth();

  // Steps: "choose" -> "checkout" -> "done"
  const [step, setStep] = useState("choose");
  const [selectedTierId, setSelectedTierId] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Simulated checkout fields (no real payment gateway)
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);

  // Auto-select the first available ticket tier when ticketTypes load or update
  useEffect(() => {
    const currentStillValid = ticketTypes.some(
      (t) => t._id === selectedTierId && t.remainingQuantity > 0
    );
    if (!currentStillValid) {
      const firstAvailable = ticketTypes.find((t) => t.remainingQuantity > 0);
      setSelectedTierId(firstAvailable ? firstAvailable._id : "");
    }
  }, [ticketTypes, selectedTierId]);

  if (!event) return null;

  const isCancelled = event.status === "cancelled";
  const isPast = new Date(event.dateTime) < new Date();
  const allSoldOut =
    ticketTypes.length > 0 && ticketTypes.every((t) => t.remainingQuantity === 0);

  const selectedTier = ticketTypes.find((t) => t._id === selectedTierId);
  const numericQty = Number(quantity) || 0;
  const totalPrice = selectedTier && numericQty > 0 ? selectedTier.price * numericQty : 0;

  const formatPrice = (amount) => (amount === 0 ? "Free" : `$${amount}`);

  // Step 1 -> Step 2
  const handleProceedToCheckout = (e) => {
    e.preventDefault();
    setError("");

    if (!selectedTier) {
      setError("Please select an available ticket type.");
      return;
    }
    if (!Number.isInteger(numericQty) || numericQty < 1) {
      setError("Quantity must be a whole number of at least 1.");
      return;
    }
    if (numericQty > selectedTier.remainingQuantity) {
      setError(
        selectedTier.remainingQuantity === 0
          ? "Sold out!"
          : `Sold out: only ${selectedTier.remainingQuantity} ticket(s) left for ${selectedTier.name}.`
      );
      return;
    }

    if (!cardName && user?.name) {
      setCardName(user.name);
    }
    setStep("checkout");
  };

  // Step 2 -> POST /api/bookings -> Step 3
  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    setError("");

    const cleanCardDigits = cardNumber.replace(/\s+/g, "");
    if (!cardName.trim()) {
      setError("Please enter the cardholder name.");
      return;
    }
    if (!/^\d{16}$/.test(cleanCardDigits)) {
      setError("Please enter a 16-digit card number (any 16 digits work for simulated checkout).");
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/bookings", {
        eventId: event._id,
        ticketTypeId: selectedTierId,
        quantity: numericQty,
      });
      setCreatedBooking(data);
      setStep("done");
      if (onBookingSuccess) onBookingSuccess();
    } catch (err) {
      const msg = err.response?.data?.message || "Could not complete booking.";
      setError(msg);
      setStep("choose");
      // Refresh remaining ticket counts in case another attendee took the last seats
      if (onBookingSuccess) onBookingSuccess();
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookMore = () => {
    setCreatedBooking(null);
    setQuantity(1);
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setError("");
    setStep("choose");
  };

  return (
    <div className="booking-panel">
      <h3>Book Tickets</h3>

      {/* Closed states: cancelled event, past event, or no ticket tiers */}
      {isCancelled ? (
        <div className="error-box">
          This event has been cancelled by the organizer and can no longer be booked.
        </div>
      ) : isPast ? (
        <div className="error-box">
          This event has already taken place. Ticket booking is closed.
        </div>
      ) : ticketTypes.length === 0 ? (
        <p style={{ color: "#64748b" }}>No ticket tiers have been published for this event yet.</p>
      ) : (
        <>
          {/* STEP 1: Choose ticket tier & quantity */}
          {step === "choose" && (
            <form onSubmit={handleProceedToCheckout}>
              {error && <div className="error-box">{error}</div>}

              <table className="ticket-table">
                <thead>
                  <tr>
                    <th>Select</th>
                    <th>Ticket Type</th>
                    <th>Price</th>
                    <th>Availability</th>
                  </tr>
                </thead>
                <tbody>
                  {ticketTypes.map((tier) => {
                    const soldOut = tier.remainingQuantity === 0;
                    return (
                      <tr
                        key={tier._id}
                        className={soldOut ? "ticket-row-soldout" : "ticket-row-clickable"}
                        onClick={() => {
                          if (!soldOut) {
                            setSelectedTierId(tier._id);
                            setError("");
                          }
                        }}
                      >
                        <td>
                          <input
                            type="radio"
                            name="ticketTier"
                            value={tier._id}
                            checked={selectedTierId === tier._id}
                            disabled={soldOut}
                            onChange={() => {
                              setSelectedTierId(tier._id);
                              setError("");
                            }}
                          />
                        </td>
                        <td>
                          <strong>{tier.name}</strong>
                        </td>
                        <td>{formatPrice(tier.price)}</td>
                        <td>
                          {soldOut ? (
                            <span className="sold-out-text">Sold out</span>
                          ) : (
                            `${tier.remainingQuantity} remaining`
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {allSoldOut ? (
                <div className="error-box">All ticket tiers for this event are sold out.</div>
              ) : !user ? (
                <div
                  style={{
                    background: "#eef2ff",
                    padding: "0.85rem 1rem",
                    borderRadius: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "0.75rem",
                  }}
                >
                  <span style={{ fontSize: "0.92rem", color: "#3730a3" }}>
                    Please sign in as an attendee (or click <strong>Dev Bypass Login</strong> above) to book tickets.
                  </span>
                  <Link to="/login" className="btn">
                    Sign In to Book
                  </Link>
                </div>
              ) : (
                <div className="booking-controls-row">
                  <div className="form-group booking-qty-box">
                    <label htmlFor="ticket-qty">Quantity</label>
                    <input
                      id="ticket-qty"
                      type="number"
                      min="1"
                      max={selectedTier ? selectedTier.remainingQuantity : 1}
                      value={quantity}
                      onChange={(e) => {
                        setQuantity(e.target.value);
                        setError("");
                      }}
                    />
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                    <span className="booking-total">Total: {formatPrice(totalPrice)}</span>
                    <button type="submit" className="btn" disabled={!selectedTier}>
                      Proceed to Checkout
                    </button>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* STEP 2: Simulated Checkout */}
          {step === "checkout" && selectedTier && (
            <form onSubmit={handleConfirmPayment}>
              <div className="checkout-summary">
                <span>
                  <strong>
                    {numericQty} × {selectedTier.name}
                  </strong>{" "}
                  — {event.title}
                </span>
                <strong style={{ fontSize: "1.1rem", color: "#1e1b4b" }}>
                  {formatPrice(totalPrice)}
                </strong>
              </div>

              <div className="sim-notice">
                <strong>Simulated Checkout:</strong> No real payment is charged. Enter any name and any 16-digit card number to complete your booking.
              </div>

              {error && <div className="error-box">{error}</div>}

              <div className="form-group">
                <label htmlFor="sim-card-name">Cardholder Name</label>
                <input
                  id="sim-card-name"
                  type="text"
                  placeholder="John Ashraf"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="sim-card-number">Card Number (16 digits)</label>
                <input
                  id="sim-card-number"
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                />
              </div>

              <div className="checkout-grid-2">
                <div className="form-group">
                  <label htmlFor="sim-card-expiry">Expiry (MM/YY)</label>
                  <input
                    id="sim-card-expiry"
                    type="text"
                    placeholder="08/28"
                    maxLength={5}
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="sim-card-cvv">CVV</label>
                  <input
                    id="sim-card-cvv"
                    type="text"
                    placeholder="123"
                    maxLength={4}
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                  />
                </div>
              </div>

              <div className="btn-row">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={submitting}
                  onClick={() => {
                    setError("");
                    setStep("choose");
                  }}
                >
                  Back
                </button>
                <button type="submit" className="btn" disabled={submitting}>
                  {submitting ? "Processing..." : `Confirm & Pay ${formatPrice(totalPrice)}`}
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Booking Confirmed + Unique Ticket Code */}
          {step === "done" && createdBooking && (
            <div className="booking-success-box">
              <div style={{ fontSize: "2.5rem", marginBottom: "0.25rem" }}>✅</div>
              <h4>Booking Confirmed!</h4>
              <p style={{ color: "#475569", fontSize: "0.92rem", marginTop: "0.25rem" }}>
                Save your unique ticket code for check-in at the event:
              </p>
              <div className="ticket-code-badge">{createdBooking.ticketCode}</div>

              <div className="btn-row" style={{ justifyContent: "center" }}>
                <Link to="/my-bookings" className="btn">
                  View My Bookings
                </Link>
                <button type="button" className="btn btn-secondary" onClick={handleBookMore}>
                  Book More Tickets
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
