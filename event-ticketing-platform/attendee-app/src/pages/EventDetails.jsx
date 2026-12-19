import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import BookingPanel from "../components/BookingPanel";
import FlagButtonStub from "../components/FlagButtonStub";

const badgeStyle = (bg, color) => ({
  display: "inline-block",
  padding: "0.15rem 0.6rem",
  borderRadius: "999px",
  fontSize: "0.75rem",
  fontWeight: 700,
  background: bg,
  color,
});

const Stars = ({ value }) => (
  <span style={{ color: "#f59e0b", letterSpacing: "1px" }} aria-label={`${value} out of 5`}>
    {"★".repeat(value)}
    {"☆".repeat(5 - value)}
  </span>
);

export default function EventDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [formError, setFormError] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [summarizing, setSummarizing] = useState(false);

  const loadEvent = useCallback(() => {
    return api
      .get(`/events/${id}`)
      .then((res) => {
        setEvent(res.data);
        setLoadError("");
      })
      .catch((err) => {
        setLoadError(err.response?.status === 404 ? "This event could not be found." : "Could not load event details.");
      });
  }, [id]);

  useEffect(() => {
    setEvent(null);
    loadEvent();
  }, [loadEvent]);

  const submitComment = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!text.trim()) {
      setFormError("Please write a comment before submitting.");
      return;
    }
    setPosting(true);
    try {
      await api.post(`/comments/${id}`, { rating, text: text.trim() });
      setText("");
      setRating(5);
      await loadEvent();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not post your review.");
    } finally {
      setPosting(false);
    }
  };

  const handleSummarizeComments = async () => {
    setSummarizing(true);
    try {
      const { data } = await api.post(`/ai/events/${id}/summarize-comments`);
      setAiSummary(data.summary);
    } catch {
      setAiSummary("Could not generate comment summary at this time.");
    } finally {
      setSummarizing(false);
    }
  };

  if (loadError) {
    return (
      <div className="container">
        <div className="error-box">{loadError}</div>
        <Link to="/" className="btn">
          Back to events
        </Link>
      </div>
    );
  }

  if (!event) return <div className="container">Loading event details...</div>;

  const isCancelled = event.status === "cancelled";
  const comments = event.comments || [];

  return (
    <div className="container">
      <div className="card">
        <img
          src={event.imageUrl}
          alt={event.title}
          style={{ width: "100%", maxHeight: "300px", objectFit: "cover", borderRadius: "8px", marginBottom: "1rem" }}
        />
        <div style={{ display: "flex", gap: "0.6rem", alignItems: "center", flexWrap: "wrap" }}>
          <h2>{event.title}</h2>
          <span style={badgeStyle("#e0e7ff", "#3730a3")}>{event.category}</span>
          {isCancelled && <span style={badgeStyle("#fee2e2", "#991b1b")}>Cancelled</span>}
        </div>
        <p style={{ color: "#64748b", margin: "0.35rem 0 0.85rem" }}>
          {new Date(event.dateTime).toLocaleString()} • {event.venue} • Hosted by{" "}
          <strong>{event.organizerId?.name}</strong>
        </p>
        <p>{event.description}</p>

        <h3 style={{ margin: "1.25rem 0 0.65rem" }}>Ticket Types</h3>
        {event.ticketTypes?.length ? (
          event.ticketTypes.map((t) => (
            <div
              key={t._id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.65rem 0",
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              <div>
                <strong>{t.name}</strong>
                <div style={{ fontSize: "0.85rem", color: "#64748b" }}>{t.price === 0 ? "Free" : `$${t.price}`}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                {t.remainingQuantity === 0 ? (
                  <span style={badgeStyle("#fee2e2", "#991b1b")}>Sold out</span>
                ) : (
                  <span style={{ fontSize: "0.9rem" }}>
                    {t.remainingQuantity} of {t.totalQuantity} left
                  </span>
                )}
              </div>
            </div>
          ))
        ) : (
          <p style={{ color: "#64748b" }}>No ticket types have been set for this event yet.</p>
        )}

        <BookingPanel event={event} ticketTypes={event.ticketTypes} onBookingSuccess={loadEvent} />
        <FlagButtonStub event={event} />
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.75rem", marginBottom: "0.35rem" }}>
          <h3>Attendee Reviews ({comments.length})</h3>
          <button className="btn btn-ai" type="button" onClick={handleSummarizeComments} disabled={summarizing}>
            {summarizing ? "Summarizing..." : "✨ AI Summarize Comments"}
          </button>
        </div>

        {aiSummary && (
          <div
            style={{
              background: "#eef2ff",
              borderLeft: "4px solid #6366f1",
              padding: "0.85rem 1rem",
              borderRadius: "6px",
              margin: "0.75rem 0 1rem",
              fontSize: "0.92rem",
            }}
          >
            <strong>AI Review Summary:</strong> {aiSummary}
          </div>
        )}
        <p style={{ marginBottom: "1rem", color: "#475569" }}>
          {comments.length > 0 ? (
            <>
              <Stars value={Math.round(event.averageRating)} /> <strong>{event.averageRating}</strong> / 5 average
            </>
          ) : (
            "No ratings yet."
          )}
        </p>

        {user?.role === "attendee" ? (
          <form onSubmit={submitComment} style={{ marginBottom: "1.25rem" }}>
            {formError && <div className="error-box">{formError}</div>}
            <div className="form-group">
              <label>Your rating</label>
              <div>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "1.6rem",
                      color: n <= rating ? "#f59e0b" : "#cbd5e1",
                    }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="comment">Your comment</label>
              <textarea
                id="comment"
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share your experience..."
                style={{ width: "100%", padding: "0.6rem 0.75rem", border: "1px solid #cbd5e1", borderRadius: "6px", font: "inherit" }}
              />
            </div>
            <button className="btn" type="submit" disabled={posting}>
              {posting ? "Posting..." : "Post review"}
            </button>
          </form>
        ) : (
          <p style={{ marginBottom: "1.25rem", color: "#64748b" }}>
            <Link to="/login" style={{ color: "#4f46e5", fontWeight: 600 }}>
              Log in as an attendee
            </Link>{" "}
            to leave a comment and rating.
          </p>
        )}

        {comments.length === 0 && <p style={{ color: "#64748b" }}>Be the first to review this event.</p>}

        {comments.map((c) => (
          <div key={c._id} style={{ padding: "0.65rem 0", borderBottom: "1px solid #e2e8f0" }}>
            <strong>{c.attendeeId?.name}</strong> • <Stars value={c.rating} />
            <span style={{ marginLeft: "0.5rem", fontSize: "0.78rem", color: "#94a3b8" }}>
              {new Date(c.createdAt).toLocaleDateString()}
            </span>
            <p style={{ marginTop: "0.25rem", fontSize: "0.92rem" }}>{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
