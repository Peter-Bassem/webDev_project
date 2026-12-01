import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function MyEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/events/mine").then((res) => setEvents(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container">Loading your events...</div>;

  return (
    <div className="container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
        <h2>My Events</h2>
        <Link to="/events/new" className="btn">+ Create New Event</Link>
      </div>
      {events.length === 0 ? (
        <div className="card">No events found. Create your first event!</div>
      ) : (
        events.map((ev) => (
          <div key={ev._id} className="card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3>{ev.title}</h3>
              <span className={`badge badge-${ev.status}`}>{ev.status}</span>
            </div>
            <p style={{ color: "#64748b", fontSize: "0.9rem", margin: "0.35rem 0" }}>
              {new Date(ev.dateTime).toLocaleString()} • {ev.venue} • {ev.category}
            </p>
            <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.85rem" }}>
              <Link to={`/events/${ev._id}/edit`} className="btn btn-secondary">Edit / Cancel (Member B)</Link>
              <Link to={`/events/${ev._id}/attendees`} className="btn">Attendees & Check-In (Member E)</Link>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
