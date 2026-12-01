import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

export default function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/events").then((res) => setEvents(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container">Loading upcoming events...</div>;

  return (
    <div className="container">
      <h2 style={{ marginBottom: "1rem" }}>Upcoming Events</h2>
      <p style={{ color: "#64748b", marginBottom: "1.25rem", fontSize: "0.9rem" }}>
        Member C: Add search bar and combined category/date filters above this grid.
      </p>
      <div className="grid">
        {events.map((ev) => (
          <div key={ev._id} className="card" style={{ padding: 0, overflow: "hidden" }}>
            <img src={ev.imageUrl} alt={ev.title} style={{ width: "100%", height: "170px", objectFit: "cover" }} />
            <div style={{ padding: "1.15rem" }}>
              <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#4f46e5" }}>{ev.category}</span>
              <h3 style={{ margin: "0.25rem 0" }}>{ev.title}</h3>
              <p style={{ fontSize: "0.85rem", color: "#64748b" }}>
                {new Date(ev.dateTime).toLocaleDateString()} • {ev.venue}
              </p>
              <p style={{ fontWeight: 700, margin: "0.65rem 0" }}>From ${ev.startingPrice}</p>
              <Link to={`/events/${ev._id}`} className="btn">View Event Details</Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
