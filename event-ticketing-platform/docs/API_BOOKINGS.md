# Bookings API Documentation (Member D)

**Base URL:** `http://localhost:5000/api/bookings`

All attendee endpoints require authentication (`Authorization: Bearer <JWT_TOKEN>`) with role `"attendee"`.
*(In dev mode, you can also send `x-dev-role: attendee` or call `POST /api/auth/dev-login` to get a token.)*

> **Postman:** Import `docs/bookings.postman_collection.json` into Postman to test all 3 endpoints immediately.

---

## 1. Book Tickets — `POST /api/bookings`

Reserves tickets atomically (enforcing the **Capacity Rule**) and creates a confirmed booking with a unique `ticketCode`.

**Request Body**
```json
{
  "ticketTypeId": "66b100000000000000000001",
  "quantity": 2
}
```

**Success Response — `201 Created`**
```json
{
  "_id": "66b200000000000000000001",
  "eventId": "66a500000000000000000001",
  "ticketTypeId": "66b100000000000000000001",
  "attendeeId": "66a000000000000000000001",
  "quantity": 2,
  "totalPrice": 50,
  "ticketCode": "TKT-8F92A1C4",
  "status": "confirmed",
  "checkedInAt": null,
  "createdAt": "2026-12-20T00:00:00.000Z",
  "updatedAt": "2026-12-20T00:00:00.000Z"
}
```

**Error Responses**

| Status | Cause | Example Response |
| :--- | :--- | :--- |
| `400` | Invalid `ticketTypeId`, non-integer `quantity < 1`, cancelled event, or past event | `{ "message": "This event is cancelled and cannot be booked" }` |
| `401` | Missing or invalid JWT token | `{ "message": "Authentication required" }` |
| `403` | Logged in as `organizer` instead of `attendee` | `{ "message": "Access restricted to attendee accounts" }` |
| `404` | Ticket tier or event does not exist | `{ "message": "Ticket type not found" }` |
| `409` | **Capacity Rule:** Not enough remaining seats | `{ "message": "Sold out: only 1 ticket(s) left", "remainingQuantity": 1 }` |

**Capacity Rule Explanation:**
Uses a single atomic MongoDB conditional update:
```js
TicketType.findOneAndUpdate(
  { _id: ticketTypeId, remainingQuantity: { $gte: quantity } },
  { $inc: { remainingQuantity: -quantity } },
  { new: true }
);
```
Because MongoDB executes single-document updates atomically, simultaneous requests competing for the last tickets can never oversell.

---

## 2. My Bookings — `GET /api/bookings/mine`

Returns all bookings belonging to the logged-in attendee (newest first), with `eventId` and `ticketTypeId` populated.

**Success Response — `200 OK`**
```json
[
  {
    "_id": "66b200000000000000000001",
    "eventId": {
      "_id": "66a500000000000000000001",
      "title": "Cairo AI & Cloud Developer Summit 2026",
      "dateTime": "2026-12-27T00:00:00.000Z",
      "venue": "Greek Campus, Downtown Cairo",
      "status": "active",
      "imageUrl": "https://images.unsplash.com/..."
    },
    "ticketTypeId": {
      "_id": "66b100000000000000000001",
      "name": "General Admission",
      "price": 25
    },
    "quantity": 2,
    "totalPrice": 50,
    "ticketCode": "TKT-8F92A1C4",
    "status": "confirmed"
  }
]
```

---

## 3. Cancel Booking — `PATCH /api/bookings/:id/cancel`

Cancels a `confirmed` booking owned by the logged-in attendee and returns its tickets back to `TicketType.remainingQuantity`.

**Request Body:** None

**Success Response — `200 OK`**
Returns the updated booking object with `"status": "cancelled"`.

**Error Responses**

| Status | Cause | Example Response |
| :--- | :--- | :--- |
| `400` | Invalid booking ID, not your booking, already `cancelled`, or already `checked_in` | `{ "message": "Booking not found or cannot be cancelled" }` |
| `401` | Missing or invalid JWT token | `{ "message": "Authentication required" }` |
