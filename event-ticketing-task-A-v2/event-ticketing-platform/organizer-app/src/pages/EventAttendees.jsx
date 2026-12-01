import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";

export default function EventAttendees() {
  const { id } = useParams();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    api.get(`/bookings/event/${id}`).then((res) => setBookings(res.data));
  }, [id]);

  return (
    <div className="container">
      <div className="card">
        <h2>Event Bookings & Attendee List (Event ID: {id})</h2>
        <p style={{ color: "#64748b", marginBottom: "1rem" }}>
          Seeded bookings loaded ({bookings.length}). Member E: wire Check-In and Flag Attendee actions below.
        </p>
        {bookings.map((b) => (
          <div key={b._id} style={{ padding: "0.75rem 0", borderBottom: "1px solid #e2e8f0" }}>
            <strong>{b.attendeeId?.name}</strong> — {b.ticketTypeId?.name} (x{b.quantity}) •{" "}
            <code>{b.ticketCode}</code> • Status: <strong>{b.status}</strong>
          </div>
        ))}
        <div className="placeholder-notice">
          <strong>Member E Workspace — Check-In & Flag No-Show</strong>
          <p style={{ marginTop: "0.4rem", fontSize: "0.9rem" }}>
            Add buttons to call <code>PATCH /api/bookings/:id/check-in</code> and <code>POST /api/flags</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
