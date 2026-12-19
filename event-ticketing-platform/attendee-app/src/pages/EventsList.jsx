import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

const CATEGORIES = ["All", "Music", "Tech", "Sports", "Arts", "Business", "Other"];

const filterBarStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "0.85rem",
  alignItems: "end",
  marginBottom: "1.5rem",
};

export default function EventsList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [date, setDate] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const timer = setTimeout(() => {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== "All") params.category = category;
      if (date) params.date = date;

      api
        .get("/events", { params })
        .then((res) => {
          if (active) setEvents(res.data);
        })
        .catch(() => {
          if (active) setError("Could not load events. Please try again.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, category, date]);

  const hasFilters = search || category !== "All" || date;

  const resetFilters = () => {
    setSearch("");
    setCategory("All");
    setDate("");
  };

  const formatPrice = (price) => (price === 0 ? "Free" : `$${price}`);

  return (
    <div className="container">
      <h2 style={{ marginBottom: "1rem" }}>Upcoming Events</h2>

      <div className="card" style={filterBarStyle}>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="search">Search by title</label>
          <input
            id="search"
            type="text"
            placeholder="e.g. Jazz"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="category">Category</label>
          <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ margin: 0 }}>
          <label htmlFor="date">Date</label>
          <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div>
          <button className="btn btn-secondary" onClick={resetFilters} disabled={!hasFilters}>
            Clear filters
          </button>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {loading && <p style={{ color: "#64748b" }}>Loading upcoming events...</p>}

      {!loading && !error && events.length === 0 && (
        <div className="card" style={{ textAlign: "center", color: "#64748b" }}>
          <h3 style={{ marginBottom: "0.35rem" }}>No events found</h3>
          <p>{hasFilters ? "Try changing or clearing your filters." : "Check back soon for new events."}</p>
        </div>
      )}

      {!loading && events.length > 0 && (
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
                <p style={{ fontWeight: 700, margin: "0.65rem 0" }}>
                  {ev.ticketTypes?.length ? `From ${formatPrice(ev.startingPrice)}` : "Tickets not available yet"}
                </p>
                <Link to={`/events/${ev._id}`} className="btn">
                  View Event Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
