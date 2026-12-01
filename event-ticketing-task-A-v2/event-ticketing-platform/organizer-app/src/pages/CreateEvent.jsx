import React from "react";

export default function CreateEvent() {
  return (
    <div className="container">
      <div className="card">
        <h2>Create New Event</h2>
        <div className="placeholder-notice">
          <strong>Member B Workspace — Create Event & Ticket Types</strong>
          <p style={{ marginTop: "0.5rem", fontSize: "0.9rem" }}>
            Implement the event creation form (title, description, category, dateTime, venue, imageUrl)
            and dynamic ticket tier builder (name, price, totalQuantity) posting to <code>POST /api/events</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
