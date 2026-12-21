import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

const CATEGORIES = ["Music", "Tech", "Sports", "Arts", "Business", "Other"];

function toDatetimeLocalValue(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [dateTime, setDateTime] = useState("");
  const [venue, setVenue] = useState("");
  const [timeMissing, setTimeMissing] = useState(false); // date picked but no time yet
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState("active");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get(`/events/${id}`)
      .then((res) => {
        const ev = res.data;
        setTitle(ev.title || "");
        setDescription(ev.description || "");
        setCategory(ev.category || "Other");
        setDateTime(toDatetimeLocalValue(ev.dateTime));
        setVenue(ev.venue || "");
        setImageUrl(ev.imageUrl || "");
        setStatus(ev.status || "active");
      })
      .catch(() => setError("Could not load event details."))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.patch(`/events/${id}`, {
        title: title.trim(),
        description: description.trim(),
        category,
        dateTime,
        venue: venue.trim(),
        imageUrl: imageUrl.trim(),
      });
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelEvent() {
    const ok = window.confirm("Cancel this event? Attendees will no longer be able to book tickets.");
    if (!ok) return;

    setSaving(true);
    setError("");
    try {
      await api.patch(`/events/${id}`, { status: "cancelled" });
      setStatus("cancelled");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel event.");
    } finally {
      setSaving(false);
    }
  }

  // Shows a hint under Date & Time when a past date is picked
  const isPastDate = dateTime && new Date(dateTime) <= new Date();

  if (loading) return <div className="container">Loading event...</div>;

  return (
    <div className="container" style={{ maxWidth: "700px" }}>
      <div className="card">
        <Link to="/" style={{ color: "#2563eb", fontSize: "0.9rem" }}>← Back to My Events</Link>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "0.5rem 0 1rem" }}>
          <h2>Edit Event</h2>
          <span className={`badge badge-${status}`}>{status}</span>
        </div>

        {error && <div className="error-box">{error}</div>}

        <form onSubmit={handleSave}>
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
              <input type="datetime-local" min={toDatetimeLocalValue(new Date().toISOString())} value={dateTime} onBlur={(e) => setTimeMissing(e.target.validity.badInput)} onChange={(e) => { setTimeMissing(false); setDateTime(e.target.value); }} required />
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
              <label>Image URL</label>
              <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
            </div>
          </div>

          <div style={{ display: "flex", gap: "0.75rem", marginTop: "1rem" }}>
            <button type="submit" className="btn" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
            {status === "active" && (
              <button type="button" className="btn btn-danger" disabled={saving} onClick={handleCancelEvent}>
                Cancel Event
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
