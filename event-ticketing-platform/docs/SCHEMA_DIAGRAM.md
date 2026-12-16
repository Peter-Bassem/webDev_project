# Database Schema Diagram & Specifications

## Entity-Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USER ||--o{ EVENT : "organizes (organizerId)"
    USER ||--o{ BOOKING : "makes (attendeeId)"
    USER ||--o{ COMMENT : "writes (attendeeId)"
    USER ||--o{ FLAG : "submits (reporterId)"
    USER ||--o{ FLAG : "receives (targetUserId)"
    EVENT ||--|{ TICKET_TYPE : "offers (eventId)"
    EVENT ||--o{ BOOKING : "has (eventId)"
    EVENT ||--o{ COMMENT : "receives (eventId)"
    EVENT ||--o{ FLAG : "referenced in (eventId)"
    TICKET_TYPE ||--o{ BOOKING : "reserved via (ticketTypeId)"

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role "organizer | attendee"
        datetime createdAt
        datetime updatedAt
    }

    EVENT {
        ObjectId _id PK
        ObjectId organizerId FK
        string title
        string description
        string category "Music | Tech | Sports | Arts | Business | Other"
        datetime dateTime
        string venue
        string imageUrl
        string status "active | cancelled"
        datetime createdAt
        datetime updatedAt
    }

    TICKET_TYPE {
        ObjectId _id PK
        ObjectId eventId FK
        string name "e.g., General, VIP"
        number price
        number totalQuantity
        number remainingQuantity
        datetime createdAt
        datetime updatedAt
    }

    BOOKING {
        ObjectId _id PK
        ObjectId eventId FK
        ObjectId ticketTypeId FK
        ObjectId attendeeId FK
        number quantity
        number totalPrice
        string ticketCode UK "e.g., TKT-8F92A1C4"
        string status "confirmed | cancelled | checked_in"
        datetime checkedInAt
        datetime createdAt
        datetime updatedAt
    }

    COMMENT {
        ObjectId _id PK
        ObjectId eventId FK
        ObjectId attendeeId FK
        number rating "1 to 5"
        string text
        datetime createdAt
        datetime updatedAt
    }

    FLAG {
        ObjectId _id PK
        ObjectId eventId FK
        ObjectId reporterId FK
        ObjectId targetUserId FK
        string targetRole "attendee | organizer"
        string reason
        string status "open | resolved"
        datetime createdAt
        datetime updatedAt
    }
```
