import React, { useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/bookings.css";

// =========================================================
// Member D — BookingPanel.jsx
// Placed inside EventDetails.jsx (Member C's page).
// Handles 3 steps:
//   1. "choose"   -> Pick a ticket tier and quantity
//   2. "checkout" -> Simulated card checkout (no real payment)
//   3. "done"     -> Show confirmation + unique ticket code
// =========================================================

// Simple helper: checks if the card input has exactly 16 numbers (ignoring spaces)
function isValidCardNumber(inputText) {
  const digits = inputText.replaceAll(" ", "");
  if (digits.length !== 16) return false;

  for (let i = 0; i < digits.length; i++) {
    if (digits[i] < "0" || digits[i] > "9") {
      return false;
    }
  }
  return true;
}

// Simple helper: checks expiry is MM/YY with a real month and is not in the past
function isValidExpiry(inputText) {
  if (!/^\d{2}\/\d{2}$/.test(inputText)) return false;
  const month = Number(inputText.slice(0, 2));
  const year = 2000 + Number(inputText.slice(3, 5));
  if (month < 1 || month > 12) return false;

  // A card is valid until the last day of its expiry month
  const endOfMonth = new Date(year, month, 1);
  return endOfMonth > new Date();
}

// Simple helper: keeps up to 16 digits, in groups of 4 (4148 1458 4384 8646)
function formatCardNumber(inputText) {
  const digits = inputText.replace(/[^0-9]/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

// Simple helper: keeps only digits and adds the "/" after the month (0828 -> 08/28)
function formatExpiry(inputText) {
  let digits = inputText.replace(/[^0-9]/g, "");
  // A first digit of 2-9 can only be a one-digit month, so "4" becomes "04"
  if (digits[0] > "1") digits = "0" + digits;
  // Months stop at 12, so "13" becomes "01" + "3"
  if (Number(digits.slice(0, 2)) > 12) digits = "0" + digits;
  digits = digits.slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function formatPrice(amount) {
  if (amount === 0) return "Free";
  return `$${amount}`;
}

export default function BookingPanel({ event, ticketTypes = [], onBookingSuccess }) {
  const { user } = useAuth();

  // ----- 1. State -----
  const [step, setStep] = useState("choose"); // "choose" | "checkout" | "done"
  const [selectedTierId, setSelectedTierId] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Simulated checkout form state
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [digitHint, setDigitHint] = useState(""); // which card field got a letter typed in

  // Request feedback state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdBooking, setCreatedBooking] = useState(null);

  if (!event) return null;

  // ----- 2. Derived Values -----
  const isCancelled = event.status === "cancelled";
  const isPast = new Date(event.dateTime) < new Date();
  const allSoldOut =
    ticketTypes.length > 0 && ticketTypes.every((tier) => tier.remainingQuantity === 0);

  const selectedTier = ticketTypes.find((tier) => tier._id === selectedTierId);
  const numericQty = Number(quantity) || 0;
  const totalPrice = selectedTier && numericQty > 0 ? selectedTier.price * numericQty : 0;

  // ----- 3. Step Handlers -----

  // Step 1 -> Step 2: Validate selection before opening simulated checkout
  function handleProceedToCheckout(e) {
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
      if (selectedTier.remainingQuantity === 0) {
        setError("Sold out!");
      } else {
        setError(
          `Sold out: only ${selectedTier.remainingQuantity} ticket(s) left for ${selectedTier.name}.`
        );
      }
      return;
    }

    // Pre-fill cardholder name with the logged-in user's name
    if (!cardName && user && user.name) {
      setCardName(user.name);
    }
    setStep("checkout");
  }

  // Step 2 -> Step 3: Send POST /api/bookings to the server
  async function handleConfirmPayment(e) {
    e.preventDefault();
    setError("");

    if (!cardName.trim()) {
      setError("Please enter the cardholder name.");
      return;
    }
    if (!isValidCardNumber(cardNumber)) {
      setError("Please enter a 16-digit card number (any 16 digits work for simulated checkout).");
      return;
    }
    if (!isValidExpiry(cardExpiry)) {
      setError("Please enter a valid expiry date (MM/YY) that is not in the past.");
      return;
    }
    if (!/^\d{3}$/.test(cardCvv)) {
      setError("Please enter a 3-digit CVV.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post("/bookings", {
        eventId: event._id,
        ticketTypeId: selectedTierId,
        quantity: numericQty,
      });

      setCreatedBooking(response.data);
      setStep("done");

      // Refresh event details so remaining ticket counts update immediately
      if (onBookingSuccess) {
        onBookingSuccess();
      }
    } catch (err) {
      const serverMessage = err.response?.data?.message || "Could not complete booking.";
      setError(serverMessage);
      setStep("choose");
    } finally {
      setSubmitting(false);
    }
  }

  // Reset form so the user can book another ticket
  // Shows a "Numbers only" hint under a card field when a letter is typed
  function checkDigits(field, inputText) {
    setDigitHint(/[^0-9 /]/.test(inputText) ? field : "");
  }

  function handleBookMore() {
    setCreatedBooking(null);
    setQuantity(1);
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setError("");
    setStep("choose");
  }

  // ----- 4. Render Closed States -----
  if (isCancelled) {
    return (
      <div className="booking-panel">
        <h3>Book Tickets</h3>
        <div className="error-box">
          This event has been cancelled by the organizer and can no longer be booked.
        </div>
      </div>
    );
  }

  if (isPast) {
    return (
      <div className="booking-panel">
        <h3>Book Tickets</h3>
        <div className="error-box">
          This event has already taken place. Ticket booking is closed.
        </div>
      </div>
    );
  }

  if (ticketTypes.length === 0) {
    return (
      <div className="booking-panel">
        <h3>Book Tickets</h3>
        <p className="booking-muted-text">
          No ticket tiers have been published for this event yet.
        </p>
      </div>
    );
  }

  // ----- 5. Render Active Booking Steps -----
  return (
    <div className="booking-panel">
      <h3>Book Tickets</h3>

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
                const isSoldOut = tier.remainingQuantity === 0;

                return (
                  <tr
                    key={tier._id}
                    className={isSoldOut ? "ticket-row-soldout" : ""}
                  >
                    <td>
                      <input
                        type="radio"
                        name="ticketTier"
                        value={tier._id}
                        checked={selectedTierId === tier._id}
                        disabled={isSoldOut}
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
                      {isSoldOut ? (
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

          {allSoldOut && (
            <div className="error-box">All ticket tiers for this event are sold out.</div>
          )}

          {!allSoldOut && !user && (
            <div className="login-prompt-box">
              <span className="login-prompt-text">
                Please sign in as an attendee (or click <strong>Dev Bypass Login</strong> above) to
                book tickets.
              </span>
              <Link to="/login" className="btn">
                Sign In to Book
              </Link>
            </div>
          )}

          {!allSoldOut && user && (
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

              <div className="booking-total-group">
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
            <strong className="checkout-summary-price">{formatPrice(totalPrice)}</strong>
          </div>

          <div className="sim-notice">
            <strong>Simulated Checkout:</strong> No real payment is charged. Enter any name and any
            16-digit card number to complete your booking.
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
              inputMode="numeric"
              onChange={(e) => {
                checkDigits("number", e.target.value);
                setCardNumber(formatCardNumber(e.target.value));
              }}
              required
            />
            {digitHint === "number" && <small className="field-hint">Numbers only</small>}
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
                inputMode="numeric"
                onChange={(e) => {
                  checkDigits("expiry", e.target.value);
                  setCardExpiry(formatExpiry(e.target.value));
                }}
                required
              />
              {digitHint === "expiry" && <small className="field-hint">Numbers only</small>}
            </div>

            <div className="form-group">
              <label htmlFor="sim-card-cvv">CVV</label>
              <input
                id="sim-card-cvv"
                type="text"
                placeholder="123"
                maxLength={3}
                value={cardCvv}
                inputMode="numeric"
                onChange={(e) => {
                  checkDigits("cvv", e.target.value);
                  setCardCvv(e.target.value.replace(/[^0-9]/g, ""));
                }}
                required
              />
              {digitHint === "cvv" && <small className="field-hint">Numbers only</small>}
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

      {/* STEP 3: Confirmation & Unique Ticket Code */}
      {step === "done" && createdBooking && (
        <div className="booking-success-box">
          <div className="booking-success-icon">✅</div>
          <h4>Booking Confirmed!</h4>
          <p className="booking-success-subtext">
            Save your unique ticket code for check-in at the event:
          </p>
          <div className="ticket-code-badge">{createdBooking.ticketCode}</div>
          <div className="qr-box">
            <QRCodeSVG value={createdBooking.ticketCode} size={120} />
          </div>

          <div className="btn-row btn-row-center">
            <Link to="/my-bookings" className="btn">
              View My Bookings
            </Link>
            <button type="button" className="btn btn-secondary" onClick={handleBookMore}>
              Book More Tickets
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
