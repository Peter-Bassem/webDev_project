# Event Ticketing Platform (Phase 1 MVP)

A full-stack Event Ticketing Platform built with **Node.js, Express, MongoDB (Mongoose)**, and two independent **React + Vite** frontends (`/organizer-app` and `/attendee-app`).

## Architecture & Directory Structure

```text
event-ticketing-platform/
├── server/                 # Express REST API, Mongoose models, Auth, Seed script
│   ├── src/
│   │   ├── config/         # MongoDB connection
│   │   ├── middleware/     # JWT authentication & role authorization (+ dev login bypass)
│   │   ├── models/         # User, Event, TicketType, Booking, Comment, Flag
│   │   ├── routes/         # Auth, Events, Bookings, Comments, Flags
│   │   ├── seed/           # Database seed script with sample data
│   │   └── index.js        # Server entry point
│   ├── .env.example
│   └── package.json
├── organizer-app/          # React (Vite) frontend for Event Organizers
│   ├── src/
│   │   ├── components/     # Navbar, ProtectedRoute
│   │   ├── context/        # AuthContext (with Dev Login Bypass toggle)
│   │   ├── pages/          # Login, Register, MyEvents, CreateEvent, EditEvent, EventAttendees, FlagList
│   │   └── services/       # Axios API client
│   └── package.json
├── attendee-app/           # React (Vite) frontend for Event Attendees
│   ├── src/
│   │   ├── components/     # Navbar, ProtectedRoute, BookingPanelStub (D), FlagButtonStub (E)
│   │   ├── context/        # AuthContext (with Dev Login Bypass toggle)
│   │   ├── pages/          # Login, Register, EventsList, EventDetails, MyBookings
│   │   └── services/       # Axios API client
│   └── package.json
└── docs/
    ├── SCHEMA_DIAGRAM.md   # Mermaid ER Diagram & Collection Specifications
    └── CONTRIBUTIONS.md    # Team of 5 Task & Contribution Matrix
```

## Quick Start

### 1. Prerequisites
- **Node.js** (v18+)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/event_ticketing`) or a MongoDB Atlas URI

### 2. Setup & Seed the Backend (`/server`)
```bash
cd server
cp .env.example .env
npm install
npm run seed        # Populates sample organizers, attendees, events, ticket types, bookings, comments & flags
npm run dev         # Starts Express API on http://localhost:5000
```

### 3. Start Organizer App (`/organizer-app`)
```bash
cd organizer-app
npm install
npm run dev         # Starts Organizer App on http://localhost:5173
```

### 4. Start Attendee App (`/attendee-app`)
```bash
cd attendee-app
npm install
npm run dev         # Starts Attendee App on http://localhost:5174
```

## Sample Seed Accounts
All seeded accounts use the password: **`Password123!`**

| Role | Name | Email |
| :--- | :--- | :--- |
| **Organizer** | Sarah Jenkins | `sarah@events.com` |
| **Organizer** | Marcus Vance | `marcus@events.com` |
| **Attendee** | John Ashraf | `john@attendee.com` |
| **Attendee** | Maya Lin | `maya@attendee.com` |
| **Attendee** | David Kim | `david@attendee.com` |
