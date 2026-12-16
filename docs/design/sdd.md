# Software Design Description (SDD)

**System:** Gaming Center Booking System
**Version:** 0.1 · **Date:** 2026-11-24
**Standard:** IEEE 1016 (essential views and design decisions)

## 1. Introduction

### 1.1 Purpose and scope

This document describes the architecture and detailed design of the booking system and traces design elements back to the [SRS](../srs.md). It covers the context, containers, components, data model, key flows and the architectural decisions that shape the code. A consolidated UML set (use case, class, component, sequence, state and deployment diagrams) is available in [uml.md](uml.md).

### 1.2 Design goals

- Keep business rules independent of HTTP, React and SQLite so they are cheap to test.
- Use one language (JavaScript/JSX) across the stack for a small student team.
- Persist money as integer cents and time as ISO-8601 UTC strings.
- Make the API the single source of truth for pricing; the UI only displays quotes.

## 2. Architectural views

### 2.1 Context view

```mermaid
flowchart LR
    Customer[Customer browser] -->|HTTP| SPA[React SPA]
    Admin[Administrator browser] -->|HTTP| SPA
    SPA -->|REST /api| API[Express API]
    API --> Services[Business services]
    Services --> DB[(SQLite database)]
```

### 2.2 Container view

| Container | Responsibility | Technology |
| --- | --- | --- |
| Web client | Render devices, booking form, bookings and admin panel | React + Vite |
| API server | Expose REST endpoints, validate HTTP input, serialise errors | Express 5 |
| Business services | Conflict detection, pricing, booking orchestration | Plain ES modules |
| Database | Durable storage of devices and bookings | SQLite (`node:sqlite`) |

In development, Vite proxies `/api` to the API on port 3001, so the browser sees a single origin. In production, Express serves the built `dist/` folder and the API on the same port.

### 2.3 Component view

```mermaid
flowchart TD
    subgraph Client
      Pages[Pages: Devices / Bookings / Admin]
      Forms[BookingForm + DeviceCard]
      ApiClient[api.js fetch wrapper]
      Pages --> Forms --> ApiClient
    end

    subgraph Server
      Routes[Routes: devices.js, bookings.js]
      Service[booking-service.js]
      Rules[conflict.js · pricing.js · interval.js]
      DbLayer[db.js · serializers.js]
      Routes --> Service --> Rules
      Service --> DbLayer
    end

    ApiClient -->|JSON over HTTP| Routes
    DbLayer --> DB[(SQLite)]
```

### 2.4 Data view

```mermaid
erDiagram
    DEVICE ||--o{ BOOKING : "is booked in"
    DEVICE {
      integer id PK
      string name UK
      string type
      integer hourly_rate_cents
      string status
      string created_at
    }
    BOOKING {
      integer id PK
      integer device_id FK
      string customer_name
      string start_time
      string end_time
      real hours
      integer subtotal_cents
      real discount_rate
      integer discount_cents
      integer total_cents
      string status
      string created_at
    }
```

Indexes: `idx_bookings_device_time (device_id, start_time, end_time)` supports conflict queries. Foreign keys are enabled per connection.

### 2.5 Booking sequence view

```mermaid
sequenceDiagram
    participant U as User
    participant UI as React form
    participant API as Express route
    participant S as booking-service
    participant R as pricing/conflict
    participant DB as SQLite

    U->>UI: Choose device, start time, hours
    UI->>API: POST /api/bookings/quote
    API->>S: quoteBooking()
    S->>R: calculatePrice()
    R-->>UI: Price preview
    U->>UI: Confirm booking
    UI->>API: POST /api/bookings
    API->>S: createBooking()
    S->>DB: Load device + confirmed bookings
    DB-->>S: Rows
    S->>R: addHours(), hasConflict(), calculatePrice()
    alt valid slot
      S->>DB: INSERT booking
      DB-->>S: New row
      S-->>API: Booking DTO
      API-->>UI: 201 Created
    else conflict or maintenance
      S-->>API: HttpError 409
      API-->>UI: { error, code }
    end
```

## 3. Detailed design

### 3.1 Module responsibilities

| Module | Responsibility |
| --- | --- |
| `src/server/db.js` | Open/create the SQLite file, apply schema, seed sample devices |
| `src/server/services/interval.js` | Parse timestamps, compute end time, validate duration |
| `src/server/services/conflict.js` | Half-open interval overlap check |
| `src/server/services/pricing.js` | Discount tier lookup and cent-based price calculation |
| `src/server/services/booking-service.js` | Orchestrate device/booking operations and throw `HttpError` |
| `src/server/routes/*.js` | Thin HTTP adapters; ids parsed with `parseId` |
| `src/server/app.js` | Middleware, routes, SPA fallback and uniform error handler |
| `src/client/api.js` | Single fetch wrapper and formatting helpers |
| `src/client/pages/*` | Page-level state and data loading |

### 3.2 State model

- **Device status:** `available` → `maintenance` → `available`, changed only by `PATCH /api/devices/{id}/status`.
- **Booking status:** `confirmed` → `cancelled`, changed only by `POST /api/bookings/{id}/cancel`.
- A cancelled booking is immutable afterwards; a second cancellation returns `409 ALREADY_CANCELLED`.

### 3.3 Validation sequence in `createBooking`

1. Device id parsed and device loaded (404 if missing).
2. Device must be `available` (409 otherwise).
3. Customer name trimmed and required (400 otherwise).
4. `addHours` validates `hours` and `startTime` (400 otherwise).
5. Confirmed bookings for the device are loaded.
6. `hasConflict` checks `[start, end)` overlap (409 otherwise).
7. `calculatePrice` produces integer amounts.
8. Row inserted and returned as a DTO.

### 3.4 Conflict algorithm

For candidate `C` and existing booking `E`, a conflict exists iff:

```text
E.start < C.end AND E.end > C.start
```

Cancelled bookings are filtered out in SQL before the check. Because comparisons are strict, `E.end === C.start` is not a conflict.

### 3.5 Pricing algorithm

```text
subtotal = round(hourlyRateCents * hours)
rate     = hours >= 4 ? 0.20 : hours >= 2 ? 0.10 : 0
discount = round(subtotal * rate)
total    = subtotal - discount
```

### 3.6 Error handling

`HttpError(status, message, code)` is thrown by services and translated by one Express error middleware into `{ error, code }`. Unexpected errors are logged and returned as `500 Internal server error.` No stack traces are sent to clients.

## 4. Architectural design decisions

| ID | Decision | Rationale / consequence |
| --- | --- | --- |
| ADR-001 | Use built-in `node:sqlite` instead of a native SQLite package | No compilation step on Windows; requires Node ≥ 22.5. |
| ADR-002 | Pure service modules for all business rules | Unit-testable without HTTP or DB; supports the test plan's unit level. |
| ADR-003 | Store money as integer cents | Avoids floating-point rounding errors in totals. |
| ADR-004 | Half-open intervals `[start, end)` | Makes back-to-back bookings unambiguous and testable. |
| ADR-005 | Vite dev proxy for `/api` | Avoids CORS configuration in development; production is same-origin. |
| ADR-006 | Logical cancellation instead of delete | Keeps booking history and makes state transitions auditable. |
| ADR-007 | Inject the database into `createApp` | Integration tests use isolated in-memory databases. |

## 5. Cross-cutting concerns

- **Logging:** startup message plus server-side logging of 5xx errors.
- **Configuration:** `PORT`, `DATABASE_PATH` and `SEED_DATABASE` environment variables (see `.env.example`).
- **Time handling:** client converts `datetime-local` to UTC ISO strings; the server only accepts parseable ISO timestamps.
- **Testing seams:** `createApp({ db })` and pure functions allow unit, integration and E2E levels without duplication.

## 6. Deployment view

Development: `npm run dev` starts Express (:3001) and Vite (:5173) concurrently.
Production: `npm run build` emits `dist/`, then `npm start` serves it with the API on `PORT` (default 3001). The `data/` directory must be writable for the SQLite file.

CI: `.github/workflows/ci.yml` runs coverage tests and a production build on every push and pull request.

## 7. Traceability to SRS

| SRS area | Design element |
| --- | --- |
| FR-01/FR-02/FR-12 | Device routes, `setDeviceStatus`, device state model (§3.2) |
| FR-03–FR-05, FR-09–FR-11 | `createBooking` validation sequence and conflict algorithm (§3.3, §3.4) |
| FR-06/FR-07 | `quoteBooking` and pricing algorithm (§3.5) |
| FR-08 | `cancelBooking` and booking state model (§3.2) |
| FR-13/FR-14/FR-15 | Booking routes, error handler and health endpoint (§3.6) |
| NFR-01/NFR-02 | Pure services and injected database (ADR-002, ADR-007) |
