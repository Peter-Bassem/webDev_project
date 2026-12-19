import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Html5QrcodeScanner } from "html5-qrcode";
import api from "../services/api";

const statusColors = {
  confirmed: { background: "#dbeafe", color: "#1e40af" },
  checked_in: { background: "#dcfce7", color: "#166534" },
  cancelled: { background: "#fee2e2", color: "#991b1b" },
};

export default function EventAttendees() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [flaggingId, setFlaggingId] = useState(null);
  const [flagReason, setFlagReason] = useState("Did not show up to the event without cancelling.");
  const [codeInput, setCodeInput] = useState("");
  const [scannerOpen, setScannerOpen] = useState(false);

  const loadBookings = async () => {
    try {
      const { data } = await api.get(`/bookings/event/${id}`);
      setBookings(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.get(`/events/${id}`).then((res) => setEvent(res.data)).catch(() => {});
    loadBookings();
  }, [id]);

  // Bonus: QR-Code Check-In by scanned or typed ticketCode
  const handleCheckInByCode = async (rawCode) => {
    const ticketCode = rawCode.trim().toUpperCase();
    if (!ticketCode) return;
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch("/bookings/check-in-code", { eventId: id, ticketCode });
      setMessage(`QR Check-In success: ${data.attendeeId?.name} (${data.ticketCode})`);
      setCodeInput("");
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "QR check-in failed");
    }
  };

  // Start/stop camera QR scanner when toggled
  useEffect(() => {
    if (!scannerOpen) return;
    const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: 220 }, false);
    scanner.render(
      (decodedText) => {
        scanner.clear().catch(() => {});
        setScannerOpen(false);
        handleCheckInByCode(decodedText);
      },
      () => {}
    );
    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scannerOpen, id]);

  const handleCheckIn = async (booking) => {
    setBusyId(booking._id);
    setError("");
    setMessage("");
    try {
      await api.patch(`/bookings/${booking._id}/check-in`);
      setMessage(`${booking.attendeeId?.name} checked in (${booking.ticketCode}).`);
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Check-in failed");
      await loadBookings();
    } finally {
      setBusyId(null);
    }
  };

  const handleFlag = async (booking) => {
    if (!flagReason.trim()) {
      setError("Please write a reason for the flag.");
      return;
    }
    setBusyId(booking._id);
    setError("");
    setMessage("");
    try {
      await api.post("/flags", {
        eventId: id,
        targetUserId: booking.attendeeId?._id,
        reason: flagReason.trim(),
      });
      setMessage(`${booking.attendeeId?.name} was flagged as a no-show.`);
      setFlaggingId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Flagging failed");
    } finally {
      setBusyId(null);
    }
  };

  const activeBookings = bookings.filter((b) => b.status !== "cancelled");
  const checkedIn = bookings.filter((b) => b.status === "checked_in");
  const ticketCount = activeBookings.reduce((sum, b) => sum + b.quantity, 0);

  return (
    <div className="container">
      <div className="card">
        <Link to="/" style={{ color: "#2563eb", fontSize: "0.9rem" }}>← Back to My Events</Link>
        <h2 style={{ marginTop: "0.5rem" }}>Bookings & Attendee List</h2>
        {event && (
          <p style={{ color: "#64748b", marginBottom: "1rem" }}>
            {event.title} • {new Date(event.dateTime).toLocaleString()} • {event.venue}
          </p>
        )}

        <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1rem", fontSize: "0.92rem" }}>
          <span>Bookings: <strong>{bookings.length}</strong></span>
          <span>Active tickets: <strong>{ticketCount}</strong></span>
          <span>Checked in: <strong>{checkedIn.length}</strong> / {activeBookings.length}</span>
        </div>

        {/* Bonus: QR-Code & Ticket Code Check-In */}
        <div
          style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "8px",
            padding: "0.9rem 1rem",
            marginBottom: "1rem",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Enter or scan ticket code (e.g. TKT-TECH1001)"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              style={{
                flex: "1 1 240px",
                padding: "0.55rem 0.75rem",
                border: "1px solid #cbd5e1",
                borderRadius: "6px",
              }}
            />
            <button
              type="button"
              className="btn"
              onClick={() => handleCheckInByCode(codeInput)}
            >
              Check In Code
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setScannerOpen((prev) => !prev)}
            >
              {scannerOpen ? "Close Camera Scanner" : "📷 Scan QR Code"}
            </button>
          </div>
          {scannerOpen && <div id="qr-reader" style={{ maxWidth: "360px", marginTop: "0.85rem" }} />}
        </div>

        {error && <div className="error-box">{error}</div>}
        {message && (
          <div style={{ background: "#dcfce7", color: "#166534", padding: "0.75rem", borderRadius: "6px", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {message}
          </div>
        )}

        {loading ? (
          <p>Loading bookings...</p>
        ) : bookings.length === 0 ? (
          <p style={{ color: "#64748b" }}>No bookings for this event yet.</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "2px solid #e2e8f0" }}>
                <th style={{ padding: "0.5rem" }}>Attendee</th>
                <th style={{ padding: "0.5rem" }}>Ticket</th>
                <th style={{ padding: "0.5rem" }}>Code</th>
                <th style={{ padding: "0.5rem" }}>Status</th>
                <th style={{ padding: "0.5rem" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <React.Fragment key={b._id}>
                  <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <td style={{ padding: "0.5rem" }}>
                      <strong>{b.attendeeId?.name}</strong>
                      <div style={{ color: "#64748b", fontSize: "0.8rem" }}>{b.attendeeId?.email}</div>
                    </td>
                    <td style={{ padding: "0.5rem" }}>{b.ticketTypeId?.name} (x{b.quantity})</td>
                    <td style={{ padding: "0.5rem" }}><code>{b.ticketCode}</code></td>
                    <td style={{ padding: "0.5rem" }}>
                      <span className="badge" style={statusColors[b.status]}>{b.status.replace("_", " ")}</span>
                      {b.checkedInAt && (
                        <div style={{ color: "#64748b", fontSize: "0.75rem" }}>
                          {new Date(b.checkedInAt).toLocaleString()}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "0.5rem", whiteSpace: "nowrap" }}>
                      {b.status === "confirmed" && (
                        <>
                          <button
                            className="btn"
                            style={{ padding: "0.35rem 0.75rem", marginRight: "0.4rem" }}
                            disabled={busyId === b._id}
                            onClick={() => handleCheckIn(b)}
                          >
                            Check In
                          </button>
                          <button
                            className="btn btn-warning"
                            style={{ padding: "0.35rem 0.75rem" }}
                            disabled={busyId === b._id}
                            onClick={() => setFlaggingId(flaggingId === b._id ? null : b._id)}
                          >
                            Flag No-Show
                          </button>
                        </>
                      )}
                      {b.status === "checked_in" && <span style={{ color: "#166534" }}>✓ Checked in</span>}
                      {b.status === "cancelled" && <span style={{ color: "#94a3b8" }}>—</span>}
                    </td>
                  </tr>
                  {flaggingId === b._id && (
                    <tr>
                      <td colSpan={5} style={{ padding: "0.75rem", background: "#fffbeb" }}>
                        <div className="form-group" style={{ marginBottom: "0.5rem" }}>
                          <label>Reason for flagging {b.attendeeId?.name}</label>
                          <textarea rows={2} value={flagReason} onChange={(e) => setFlagReason(e.target.value)} />
                        </div>
                        <button className="btn btn-warning" disabled={busyId === b._id} onClick={() => handleFlag(b)}>
                          Submit Flag
                        </button>{" "}
                        <button className="btn btn-secondary" onClick={() => setFlaggingId(null)}>Cancel</button>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
