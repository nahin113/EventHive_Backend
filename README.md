# EventHive — Event & Ticket Booking Platform

A scalable, modular REST API backend for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

- **Live URL:** https://event-hive-neon.vercel.app/
- **Interview Video:** https://drive.google.com/file/d/15I1QZNMlvdIY5CXNxwvQ9arYUYs1XLLp/view?usp=drive_link | https://drive.google.com/file/d/1r4VpCYbI1pTYs8fGhMtNmxm-J7HlsYOH/view?usp=drive_link

---

## Tech Stack

- **Runtime:** Node.js 22+ LTS
- **Language:** TypeScript (strict mode, ES Modules)
- **Framework:** Express 5.x
- **Database:** PostgreSQL with native `pg` (`Pool`) — raw parameterized SQL only (no ORM)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcrypt`
- **Validation:** Zod

---

## Features

- **Role-Based Access Control:** `attendee` and `organizer` roles with JWT authentication (`Authorization: Bearer <token>` or raw `<token>`).
- **Event Management:** Organizers can create, update, and delete their own events. Dynamic seat recalculation on `total_seats` updates and deletion protection when confirmed bookings exist.
- **Public Event Discovery:** Browse all events or search by `title` / `description` (`?search=...`), and view single event details with organizer info.
- **Transactional Ticket Booking & Cancellation:** Atomic seat reservation and restoration using PostgreSQL transactions (`BEGIN` / `COMMIT` / `ROLLBACK`) and row-level locking (`SELECT ... FOR UPDATE`).
- **Centralized Error Handling & Validation:** Consistent JSON responses using `AppError` and Zod validation middleware.

---

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd EventHive
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   The server initializes the PostgreSQL tables on startup and listens on `http://localhost:5000` (or your configured `PORT`).

5. **Other useful scripts:**
   - `npm start` — Run with `tsx ./src/server.ts`
   - `npm run typecheck` — Run `tsc --noEmit`

---

## Environment Variables (`.env.example`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port number the Express server listens on (defaults to `5000`) | `5000` |
| `DATABASE_URL` | PostgreSQL connection string used by `pg.Pool` | `postgresql://user:password@localhost:5432/eventhive` |
| `JWT_SECRET` | Secret key used to sign and verify JWT tokens | `change_this_secret` |
| `JWT_EXPIRES_IN` | Token expiration duration passed to `jsonwebtoken` (defaults to `7d`) | `7d` |

---

## Folder Structure

```text
├── package.json
├── tsconfig.json
├── .env.example
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   ├── error.middleware.ts
    │   └── validate.middleware.ts
    ├── types/
    │   ├── express.d.ts
    │   └── index.ts
    ├── utils/
    │   ├── AppError.ts
    │   ├── commonSchemas.ts
    │   ├── sendResponse.ts
    │   └── transaction.ts
    └── modules/
        ├── auth/
        │   ├── auth.controller.ts
        │   ├── auth.interface.ts
        │   ├── auth.repository.ts
        │   ├── auth.route.ts
        │   ├── auth.service.ts
        │   └── auth.validation.ts
        ├── event/
        │   ├── event.controller.ts
        │   ├── event.interface.ts
        │   ├── event.repository.ts
        │   ├── event.route.ts
        │   ├── event.service.ts
        │   └── event.validation.ts
        └── booking/
            ├── booking.controller.ts
            ├── booking.interface.ts
            ├── booking.repository.ts
            ├── booking.route.ts
            ├── booking.service.ts
            └── booking.validation.ts
```

---

## Database Schema Summary

Tables are created automatically on startup via `initDB()` in `src/config/db.ts`:

- **`users`**: `id` (SERIAL PK), `name`, `email` (UNIQUE), `password` (bcrypt hash, never returned), `role` (`'attendee'` or `'organizer'`, default `'attendee'`), `created_at`, `updated_at`.
- **`events`**: `id` (SERIAL PK), `title`, `description`, `category`, `date`, `location`, `total_seats` (`> 0`), `available_seats` (`>= 0` and `<= total_seats`), `price` (`NUMERIC(10,2) >= 0`), `organizer_id` (FK -> `users.id`), `created_at`, `updated_at`.
- **`bookings`**: `id` (SERIAL PK), `event_id` (FK -> `events.id ON DELETE CASCADE`), `attendee_id` (FK -> `users.id`), `tickets_booked` (`> 0`), `total_price` (`NUMERIC(10,2) >= 0`), `status` (`'confirmed'` or `'cancelled'`, default `'confirmed'`), `created_at`, `updated_at`.

---

## API Documentation

Base URL: `/api/v1`

### Authentication

#### 1. Register User
- **Method & Path:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:** (`role` is optional, defaults to `"attendee"`; accepts `"attendee"` or `"organizer"`)
  ```json
  {
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "password": "securePassword123",
    "role": "organizer"
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer",
      "created_at": "2026-11-15T09:00:00.000Z",
      "updated_at": "2026-11-15T09:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` Validation failure · `409` Email already registered

#### 2. User Login
- **Method & Path:** `POST /api/v1/auth/login`
- **Access:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "email": "sarah@eventhive.com",
    "password": "securePassword123"
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com",
        "role": "organizer"
      }
    }
  }
  ```
- **Error Cases:** `400` Validation failure · `401` Invalid email or password

---

### Events

#### 3. Create Event
- **Method & Path:** `POST /api/v1/events`
- **Access:** Protected (`organizer` role only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `<JWT_TOKEN>`), `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "price": 1500.0
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Event created successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` Validation failure · `401` Missing/invalid token · `403` Caller is not an organizer

#### 4. Get All Events
- **Method & Path:** `GET /api/v1/events` (optional `?search=<keyword>`)
- **Access:** Public
- **Headers:** None required
- **Request Body:** None
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Events retrieved successfully",
    "data": [
      {
        "id": 1,
        "title": "TypeScript Advanced Architecture",
        "description": "Deep dive into enterprise TS patterns and modular design.",
        "category": "tech",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub",
        "total_seats": 50,
        "available_seats": 50,
        "price": "1500.00",
        "organizer_id": 1,
        "created_at": "2026-11-15T10:30:00.000Z",
        "updated_at": "2026-11-15T10:30:00.000Z"
      }
    ]
  }
  ```
- **Error Cases:** `400` Invalid query parameters

#### 5. Get Single Event by ID
- **Method & Path:** `GET /api/v1/events/:id`
- **Access:** Public
- **Headers:** None required
- **Request Body:** None
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Event retrieved successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "organizer": {
        "id": 1,
        "name": "Sarah Connor",
        "email": "sarah@eventhive.com"
      },
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` Invalid event id · `404` Event not found

#### 6. Update Event
- **Method & Path:** `PATCH /api/v1/events/:id`
- **Access:** Protected (`organizer` who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `<JWT_TOKEN>`), `Content-Type: application/json`
- **Request Body:** (at least one updatable field: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`)
  ```json
  {
    "title": "TypeScript Masterclass",
    "total_seats": 60
  }
  ```
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Event updated successfully",
    "data": {
      "id": 1,
      "title": "TypeScript Masterclass",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 60,
      "available_seats": 60,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T11:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` Validation failure / empty body / `total_seats` below tickets sold · `401` Missing/invalid token · `403` Not the owner · `404` Event not found

#### 7. Delete Event
- **Method & Path:** `DELETE /api/v1/events/:id`
- **Access:** Protected (`organizer` who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `<JWT_TOKEN>`)
- **Request Body:** None
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Error Cases:** `400` Event has confirmed bookings · `401` Missing/invalid token · `403` Not the owner · `404` Event not found

---

### Bookings

#### 8. Book Event Tickets
- **Method & Path:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `<JWT_TOKEN>`), `Content-Type: application/json`
- **Request Body:**
  ```json
  {
    "event_id": 1,
    "tickets_booked": 2
  }
  ```
- **Success Response (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Tickets booked successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T11:15:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` Validation failure / insufficient seats / event already passed · `401` Missing/invalid token · `403` Organizer booking own event · `404` Event not found

#### 9. Get User Bookings
- **Method & Path:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user; returns only caller's bookings, newest first)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `<JWT_TOKEN>`)
- **Request Body:** None
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Bookings retrieved successfully",
    "data": [
      {
        "id": 1,
        "event": {
          "id": 1,
          "title": "TypeScript Masterclass",
          "date": "2026-12-10T10:00:00.000Z",
          "location": "Dhaka Tech Hub"
        },
        "tickets_booked": 2,
        "total_price": "3000.00",
        "status": "confirmed",
        "created_at": "2026-11-15T11:15:00.000Z"
      }
    ]
  }
  ```
- **Error Cases:** `401` Missing/invalid token

#### 10. Cancel Booking
- **Method & Path:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (booking owner)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `<JWT_TOKEN>`)
- **Request Body:** None
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Booking cancelled successfully",
    "data": {
      "id": 1,
      "event_id": 1,
      "attendee_id": 2,
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "cancelled",
      "created_at": "2026-11-15T11:15:00.000Z",
      "updated_at": "2026-11-15T12:00:00.000Z"
    }
  }
  ```
- **Error Cases:** `400` Invalid booking id / event already passed · `401` Missing/invalid token · `403` Booking belongs to another user · `404` Booking not found · `409` Booking is already cancelled
