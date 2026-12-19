import React, { useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const REASONS = [
  "Event cancelled without notice",
  "Event misrepresented (details did not match the listing)",
];

export default function FlagButtonStub({ event }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!event) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const reason = details.trim() ? `${category}: ${details.trim()}` : category;
      await api.post("/flags", { eventId: event._id, reason });
      setSuccess("Thanks — your report about the organizer was submitted.");
      setOpen(false);
      setDetails("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit the report");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="stub-box">
      <h4>Report Organizer</h4>
      <p style={{ fontSize: "0.88rem", color: "#475569", margin: "0.35rem 0 0.75rem" }}>
        Had a problem with <strong>{event.organizerId?.name}</strong>? Let us know.
      </p>

      {success && <p style={{ color: "#166534", fontSize: "0.9rem", marginBottom: "0.5rem" }}>{success}</p>}

      {!user ? (
        <p style={{ fontSize: "0.88rem", color: "#64748b" }}>Log in as an attendee to report this organizer.</p>
      ) : !open ? (
        <button className="btn btn-secondary" onClick={() => { setOpen(true); setSuccess(""); setError(""); }}>
          Report Organizer
        </button>
      ) : (
        <form onSubmit={handleSubmit}>
          {error && <div className="error-box">{error}</div>}
          <div className="form-group">
            <label>Reason</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Details (optional)</label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              style={{ width: "100%", padding: "0.6rem 0.75rem", border: "1px solid #cbd5e1", borderRadius: "6px", fontSize: "0.95rem" }}
            />
          </div>
          <button className="btn" type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit Report"}
          </button>{" "}
          <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>Cancel</button>
        </form>
      )}
    </div>
  );
}
