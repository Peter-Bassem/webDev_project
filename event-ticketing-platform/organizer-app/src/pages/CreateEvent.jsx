import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const CATEGORIES = ["Music", "Tech", "Sports", "Arts", "Business", "Other"];

const pad = (n) => String(n).padStart(2, "0");
const nowLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// Unfinished event form is kept in the browser so it is not lost when leaving the page
const DRAFT_KEY = "createEventDraft";
const DEFAULT_TIERS = [{ name: "General Admission", price: 25, totalQuantity: 100 }];

function loadDraft() {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY));
  } catch {
    return null;
  }
}

export default function CreateEvent() {
  const navigate = useNavigate();
  const [draft] = useState(loadDraft);
  const [draftRestored, setDraftRestored] = useState(Boolean(draft));

  // Event details
  const [title, setTitle] = useState(draft?.title || "");
  const [description, setDescription] = useState(draft?.description || "");
  const [category, setCategory] = useState(draft?.category || "Tech");
  const [dateTime, setDateTime] = useState(draft?.dateTime || "");
  const [venue, setVenue] = useState(draft?.venue || "");
  const [timeMissing, setTimeMissing] = useState(false); // date picked but no time yet
  const [imageUrl, setImageUrl] = useState(draft?.imageUrl || "");

  // Ticket tiers (e.g. General, VIP)
  const [ticketTypes, setTicketTypes] = useState(draft?.ticketTypes || DEFAULT_TIERS);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Save the draft on every change (only once something has been typed)
  useEffect(() => {
    if (!title && !description && !dateTime && !venue && !imageUrl) return;
    localStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({ title, description, category, dateTime, venue, imageUrl, ticketTypes })
    );
  }, [title, description, category, dateTime, venue, imageUrl, ticketTypes]);

  function discardDraft() {
    localStorage.removeItem(DRAFT_KEY);
    setTitle("");
    setDescription("");
    setCategory("Tech");
    setDateTime("");
    setVenue("");
    setImageUrl("");
    setTicketTypes(DEFAULT_TIERS);
    setDraftRestored(false);
  }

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
      localStorage.removeItem(DRAFT_KEY);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create event.");
    } finally {
      setSubmitting(false);
    }
  }

  // Shows a hint under Date & Time when a past date is picked
  const isPastDate = dateTime && new Date(dateTime) <= new Date();

  return (
    <div className="container" style={{ maxWidth: "720px" }}>
      <div className="card">
        <Link to="/" style={{ color: "#2563eb", fontSize: "0.9rem" }}>← Back to My Events</Link>
        <h2 style={{ margin: "0.5rem 0 1rem" }}>Create New Event</h2>
        {draftRestored && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#eff6ff", color: "#1e40af", padding: "0.6rem 0.75rem", borderRadius: "6px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            <span>Draft restored from your last visit.</span>
            <button type="button" className="btn btn-secondary" style={{ padding: "0.3rem 0.75rem" }} onClick={discardDraft}>
              Discard draft
            </button>
          </div>
        )}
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
              <input type="datetime-local" min={nowLocal()} value={dateTime} onBlur={(e) => setTimeMissing(e.target.validity.badInput)} onChange={(e) => { setTimeMissing(false); setDateTime(e.target.value); }} required />
              {timeMissing && <small className="field-hint">Please pick a time too (hour, minutes and AM/PM)</small>}
              {isPastDate && <small className="field-hint">Please pick a future date and time</small>}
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
