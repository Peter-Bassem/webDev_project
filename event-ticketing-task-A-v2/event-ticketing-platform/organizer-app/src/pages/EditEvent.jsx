import React from "react";
import { useParams } from "react-router-dom";

export default function EditEvent() {
  const { id } = useParams();
  return (
    <div className="container">
      <div className="card">
        <h2>Edit / Cancel Event (ID: {id})</h2>
        <div className="placeholder-notice">
          <strong>Member B Workspace — Edit & Cancel Event</strong>
          <p style={{ marginTop: "0.5rem", fontSize: "0.9rem" }}>
            Load event via <code>GET /api/events/{id}</code> and submit updates or status change via <code>PATCH /api/events/{id}</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
