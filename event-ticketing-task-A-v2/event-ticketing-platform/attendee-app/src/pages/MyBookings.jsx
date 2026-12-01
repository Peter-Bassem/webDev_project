import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import "../components/BookingPanel.css";

// Member D — My Bookings Page + Cancel Booking
export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = async () => {
    try {
      const { data } = await api.get("/bookings/mine");
      setBookings(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking? Your tickets will be returned to availability."
    );
    if (!confirmed) return;

    setCancellingId(bookingId);
    setError("");
    try {
      await api.patch(`/bookings/${bookingId}/cancel`);
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  const formatStatusLabel = (status) => {
    if (status === "checked_in") return "Checked In";
    if (status === "cancelled") return "Cancelled";
    return "Confirmed";
  };

  if (loading) {
    return <div className="container">Loading your bookings...</div>;
  }

  return (
    <div className="container">
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "1rem",
            flexWrap: "wrap",
            gap: "0.5rem",
          }}
        >
          <h2>My Bookings</h2>
          <Link to="/" className="btn btn-secondary">
            Browse More Events
          </Link>
        </div>

        {error && <div className="error-box">{error}</div>}

        {bookings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "2rem 1rem", color: "#64748b" }}>
            <p style={{ marginBottom: "1rem" }}>You do not have any bookings yet.</p>
            <Link to="/" className="btn">
              Explore Upcoming Events
            </Link>
          </div>
        ) : (
          bookings.map((b) => {
            const ev = b.eventId;
            const tier = b.ticketTypeId;
            const isCancelled = b.status === "cancelled";

            return (
              <div
                key={b._id}
                className={`booking-item ${isCancelled ? "booking-item-cancelled" : ""}`}
              >
                <div>
                  <h4 style={{ fontSize: "1.05rem", marginBottom: "0.25rem" }}>
                    {ev?._id ? (
                      <Link to={`/events/${ev._id}`} style={{ color: "#1e1b4b" }}>
                        {ev.title}
                      </Link>
                    ) : (
                      ev?.title || "Event"
                    )}
                  </h4>

                  {ev && (
                    <p style={{ fontSize: "0.86rem", color: "#64748b", marginBottom: "0.35rem" }}>
                      {new Date(ev.dateTime).toLocaleString()} • {ev.venue}
                    </p>
                  )}

                  <p style={{ fontSize: "0.92rem", marginBottom: "0.4rem" }}>
                    Tier: <strong>{tier?.name || "Standard"}</strong> • Quantity:{" "}
                    <strong>{b.quantity}</strong> • Total:{" "}
                    <strong>{b.totalPrice === 0 ? "Free" : `$${b.totalPrice}`}</strong>
                  </p>

                  <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                    <span>
                      Ticket Code: <span className="ticket-code-inline">{b.ticketCode}</span>
                    </span>
                    <span className={`status-badge status-${b.status}`}>
                      {formatStatusLabel(b.status)}
                    </span>
                    {ev?.status === "cancelled" && (
                      <span className="status-badge status-cancelled">Event Cancelled</span>
                    )}
                  </div>
                </div>

                {b.status === "confirmed" && (
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={cancellingId === b._id}
                    onClick={() => handleCancelBooking(b._id)}
                  >
                    {cancellingId === b._id ? "Cancelling..." : "Cancel Booking"}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
