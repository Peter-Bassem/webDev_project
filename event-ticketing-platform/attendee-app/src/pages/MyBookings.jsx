import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import api from "../services/api";
import "../styles/bookings.css";

// =========================================================
// Member D — MyBookings.jsx
// Route: /my-bookings (Protected for logged-in attendees)
// Displays all bookings for the current attendee and allows
// cancelling confirmed bookings to return tickets to availability.
// =========================================================

function formatStatusLabel(status) {
  if (status === "checked_in") return "Checked In";
  if (status === "cancelled") return "Cancelled";
  return "Confirmed";
}

export default function MyBookings() {
  // ----- 1. State -----
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // ----- 2. Fetch Attendee's Bookings -----
  async function loadBookings() {
    try {
      const response = await api.get("/bookings/mine");
      setBookings(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  // ----- 3. Cancel a Confirmed Booking -----
  async function handleCancelBooking(bookingId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking? Your tickets will be returned to availability."
    );
    if (!confirmed) return;

    setCancellingId(bookingId);
    setError("");
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      await loadBookings(); // Reload list so updated status shows immediately
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  }

  // ----- 4. Render -----
  if (loading) {
    return <div className="container">Loading your bookings...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div className="my-bookings-header">
          <h2>My Bookings</h2>
          <Link to="/" className="btn btn-secondary">
            Browse More Events
          </Link>
        </div>

        {error && <div className="error-box">{error}</div>}

        {bookings.length === 0 ? (
          <div className="my-bookings-empty">
            <p>You do not have any bookings yet.</p>
            <Link to="/" className="btn">
              Explore Upcoming Events
            </Link>
          </div>
        ) : (
          bookings.map((booking) => {
            const event = booking.eventId;
            const tier = booking.ticketTypeId;
            const isCancelled = booking.status === "cancelled";

            return (
              <div
                key={booking._id}
                className={`booking-item ${isCancelled ? "booking-item-cancelled" : ""}`}
              >
                <div>
                  <h4 className="booking-item-title">
                    {event ? (
                      <Link to={`/events/${event._id}`}>{event.title}</Link>
                    ) : (
                      "Event"
                    )}
                  </h4>

                  {event && (
                    <p className="booking-item-meta">
                      {new Date(event.dateTime).toLocaleString()} • {event.venue}
                    </p>
                  )}

                  <p className="booking-item-details">
                    Tier: <strong>{tier ? tier.name : "Standard"}</strong> • Quantity:{" "}
                    <strong>{booking.quantity}</strong> • Total:{" "}
                    <strong>${booking.totalPrice}</strong>
                  </p>

                  <div className="booking-item-badges">
                    <span>
                      Ticket Code:{" "}
                      <span className="ticket-code-inline">{booking.ticketCode}</span>
                    </span>
                    <span className={`status-badge status-${booking.status}`}>
                      {formatStatusLabel(booking.status)}
                    </span>
                    {event && event.status === "cancelled" && (
                      <span className="status-badge status-cancelled">Event Cancelled</span>
                    )}
                  </div>
                </div>

                {booking.status === "confirmed" && (
                  <div className="booking-actions-right">
                    <div className="qr-box-small">
                      <QRCodeSVG value={booking.ticketCode} size={78} />
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={cancellingId === booking._id}
                      onClick={() => handleCancelBooking(booking._id)}
                    >
                      {cancellingId === booking._id ? "Cancelling..." : "Cancel Booking"}
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
