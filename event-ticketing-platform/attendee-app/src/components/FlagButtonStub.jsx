import React from "react";

export default function FlagButtonStub({ event }) {
  return (
    <div className="stub-box">
      <h4>Report / Flag Organizer (Member E Stub)</h4>
      <p style={{ fontSize: "0.88rem", color: "#475569", marginTop: "0.35rem" }}>
        Member E implements the modal/form to report organizer{" "}
        <strong>{event?.organizerId?.name}</strong> via <code>POST /api/flags</code>.
      </p>
    </div>
  );
}
