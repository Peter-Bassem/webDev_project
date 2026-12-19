import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const CATEGORIES = ["Music", "Tech", "Sports", "Arts", "Business", "Other"];

export default function CreateEvent() {
  const navigate = useNavigate();

  // Event details
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Tech");
  const [dateTime, setDateTime] = useState("");
  const [venue, setVenue] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // Ticket tiers (e.g. General, VIP)
  const [ticketTypes, setTicketTypes] = useState([
    { name: "General Admission", price: 25, totalQuantity: 100 },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function updateTier(index, field, value) {
    const copy = [...ticketTypes];
    copy[index] = { ...copy[index], [field]: value };
    setTicketTypes(copy);
  }

  function addTier() {
    setTicketTypes([...ticketTypes, { name: "", price: 0, totalQuantity: 50 }]);
  }

  function removeTier(index) {
    if (ticketTypes.length === 1) return;
    setTicketTypes(ticketTypes.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const validTiers = ticketTypes.filter(
      (t) => t.name.trim() && Number(t.totalQuantity) >= 1 && Number(t.price) >= 0
    );
    if (validTiers.length === 0) {
      setError("Please add at least one valid ticket type.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/events", {
        title: title.trim(),
        description: description.trim(),
        category,
        dateTime,
        venue: venue.trim(),
        imageUrl: imageUrl.trim() || undefined,
        ticketTypes: validTiers.map((t) => ({
          name: t.name.trim(),
          price: Number(t.price),
          totalQuantity: Number(t.totalQuantity),
        })),
      });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create event.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container" style={{ maxWidth: "720px" }}>
      <div className="card">
        <Link to="/" style={{ color: "#2563eb", fontSize: "0.9rem" }}>← Back to My Events</Link>
        <h2 style={{ margin: "0.5rem 0 1rem" }}>Create New Event</h2>
        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} required />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date &amp; Time</label>
              <input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} required />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div className="form-group">
              <label>Venue</label>
              <input value={venue} onChange={(e) => setVenue(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Image URL (optional)</label>
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." />
            </div>
          </div>

          <hr style={{ margin: "1.25rem 0", border: "none", borderTop: "1px solid #e2e8f0" }} />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <h3>Ticket Types</h3>
            <button type="button" className="btn btn-secondary" onClick={addTier}>
              + Add Ticket Tier
            </button>
          </div>

          {ticketTypes.map((tier, idx) => (
            <div
              key={idx}
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr auto",
                gap: "0.75rem",
                alignItems: "end",
                marginBottom: "0.75rem",
              }}
            >
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Tier Name</label>
                <input
                  value={tier.name}
                  placeholder="e.g. VIP"
                  onChange={(e) => updateTier(idx, "name", e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Price ($)</label>
                <input
                  type="number"
                  min="0"
                  value={tier.price}
                  onChange={(e) => updateTier(idx, "price", e.target.value)}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={tier.totalQuantity}
                  onChange={(e) => updateTier(idx, "totalQuantity", e.target.value)}
                  required
                />
              </div>
              <button
                type="button"
                className="btn btn-danger"
                disabled={ticketTypes.length === 1}
                onClick={() => removeTier(idx)}
              >
                Remove
              </button>
            </div>
          ))}

          <div style={{ marginTop: "1.25rem" }}>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Creating..." : "Publish Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
