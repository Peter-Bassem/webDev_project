import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../services/api";
import BookingPanelStub from "../components/BookingPanelStub";
import FlagButtonStub from "../components/FlagButtonStub";

export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);

  const loadEvent = () => {
    api.get(`/events/${id}`).then((res) => setEvent(res.data));
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  if (!event) return <div className="container">Loading event details...</div>;

  return (
    <div className="container">
      <div className="card">
        <img
          src={event.imageUrl}
          alt={event.title}
          style={{ width: "100%", maxHeight: "300px", objectFit: "cover", borderRadius: "8px", marginBottom: "1rem" }}
        />
        <h2>{event.title}</h2>
        <p style={{ color: "#64748b", margin: "0.35rem 0 0.85rem" }}>
          {new Date(event.dateTime).toLocaleString()} • {event.venue} • Hosted by <strong>{event.organizerId?.name}</strong>
        </p>
        <p>{event.description}</p>

        <BookingPanelStub event={event} ticketTypes={event.ticketTypes} onBookingSuccess={loadEvent} />
        <FlagButtonStub event={event} />
      </div>

      <div className="card">
        <h3 style={{ marginBottom: "1rem" }}>
          Attendee Reviews ({event.comments?.length || 0}) — Avg Rating: {event.averageRating || 0} / 5
        </h3>

        {event.comments?.map((c) => (
          <div key={c._id} style={{ padding: "0.65rem 0", borderBottom: "1px solid #e2e8f0" }}>
            <strong>{c.attendeeId?.name}</strong> • {"⭐".repeat(c.rating)}
            <p style={{ marginTop: "0.25rem", fontSize: "0.92rem" }}>{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
