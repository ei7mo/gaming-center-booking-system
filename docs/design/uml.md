# UML Diagrams

**System:** Gaming Center Booking System
**Version:** 0.1 · **Date:** 2026-11-24

These diagrams use [Mermaid](https://mermaid.js.org/), so they render automatically on GitHub and in most Markdown viewers. They complement the [SDD](sdd.md) and map to the requirements in [SRS](../srs.md).

### Exported SVG files

Ready-to-insert images for a Word or PDF submission are in [`docs/design/uml/`](uml/):

| Diagram | SVG |
| --- | --- |
| Use case | [use-case.svg](uml/use-case.svg) |
| Class | [class-diagram.svg](uml/class-diagram.svg) |
| Component | [component-diagram.svg](uml/component-diagram.svg) |
| Booking sequence | [booking-sequence.svg](uml/booking-sequence.svg) |
| Cancellation sequence | [cancellation-sequence.svg](uml/cancellation-sequence.svg) |
| Device state machine | [device-state.svg](uml/device-state.svg) |
| Booking state machine | [booking-state.svg](uml/booking-state.svg) |
| Deployment | [deployment.svg](uml/deployment.svg) |

## 1. Use case diagram

Shows the two actors and the main system services. `Book a session` includes `View price quote`.

```mermaid
flowchart LR
    Customer((Customer))
    Admin((Administrator))

    subgraph GCBS[Gaming Center Booking System]
        UC01([Browse devices])
        UC02([Book a session])
        UC03([View price quote])
        UC04([Cancel a booking])
        UC05([View bookings])
        UC06([Manage device status])
    end

    Customer --> UC01
    Customer --> UC02
    Customer --> UC04
    Customer --> UC05
    Admin --> UC05
    Admin --> UC06
    UC02 -->|include| UC03
```

## 2. Class diagram

The data entities (`Device`, `Booking`), the service classes that hold business rules, the HTTP adapters and the client API wrapper.

```mermaid
classDiagram
    class Device {
        +int id
        +string name
        +string type
        +int hourlyRateCents
        +string status
    }

    class Booking {
        +int id
        +int deviceId
        +string deviceName
        +string customerName
        +string startTime
        +string endTime
        +number hours
        +int subtotalCents
        +number discountRate
        +int discountCents
        +int totalCents
        +string status
    }

    class DeviceService {
        +listDevices(db) DeviceList
        +getDevice(db, id) Device
        +setDeviceStatus(db, id, status) Device
    }

    class BookingService {
        +listBookings(db, filters) BookingList
        +getBooking(db, id) Booking
        +quoteBooking(db, input) Price
        +createBooking(db, input) Booking
        +cancelBooking(db, id) Booking
    }

    class PricingService {
        +getDiscount(hours) Discount
        +calculatePrice(input) Price
    }

    class ConflictService {
        +hasConflict(existing, candidate) boolean
    }

    class IntervalService {
        +parseInterval(interval) Interval
        +addHours(startTime, hours) string
    }

    class Database {
        +openDatabase(filename, options) Connection
        +closeDatabase(db) void
    }

    class HttpError {
        +int status
        +string code
        +string message
    }

    class DevicesRouter {
        +getAll()
        +getById(id)
        +updateStatus(id, status)
    }

    class BookingsRouter {
        +getAll(filters)
        +getById(id)
        +create(payload)
        +quote(payload)
        +cancel(id)
    }

    class ApiClient {
        +listDevices()
        +updateDeviceStatus(id, status)
        +listBookings(params)
        +quote(payload)
        +createBooking(payload)
        +cancelBooking(id)
    }

    Booking "1" --> "*" Device : reserved on
    DevicesRouter --> DeviceService : calls
    BookingsRouter --> BookingService : calls
    BookingService --> DeviceService : reads
    BookingService --> PricingService : uses
    BookingService --> ConflictService : uses
    ConflictService --> IntervalService : uses
    BookingService --> Database : reads and writes
    DeviceService --> Database : reads and writes
    BookingService ..> HttpError : throws
    DeviceService ..> HttpError : throws
    ApiClient ..> DevicesRouter : HTTP JSON
    ApiClient ..> BookingsRouter : HTTP JSON
```

## 3. Component diagram

Runtime components and their dependencies. The client talks only to the API; the API owns all business rules and database access.

```mermaid
flowchart TB
    subgraph Client["React client"]
        Pages[Device / Booking / Admin pages]
        Forms[BookingForm + DeviceCard]
        Api[api.js fetch wrapper]
        Pages --> Forms --> Api
    end

    subgraph Server["Express server"]
        BR[Bookings router]
        DR[Devices router]
        BS[booking-service]
        RULES[conflict / pricing / interval]
        DBL[db.js + serializers.js]
        BR --> BS
        DR --> BS
        BS --> RULES
        BS --> DBL
    end

    Api -->|JSON over HTTP| BR
    Api -->|JSON over HTTP| DR
    DBL --> Dataset[(SQLite database)]
```

## 4. Sequence diagram — booking a session

The happy path plus the two rejection branches (conflict and maintenance).

```mermaid
sequenceDiagram
    participant U as User
    participant UI as React form
    participant API as Express router
    participant S as booking-service
    participant R as pricing / conflict
    participant DB as SQLite

    U->>UI: Select device, start time and hours
    UI->>API: POST /api/bookings/quote
    API->>S: quoteBooking()
    S->>R: calculatePrice()
    R-->>UI: Price preview
    U->>UI: Confirm booking
    UI->>API: POST /api/bookings
    API->>S: createBooking()
    S->>DB: Load device and confirmed bookings
    DB-->>S: Rows
    S->>R: addHours(), hasConflict(), calculatePrice()

    alt slot is free and device is available
        S->>DB: INSERT booking
        DB-->>S: New row
        S-->>API: Booking DTO
        API-->>UI: 201 Created
        UI-->>U: Confirmation message
    else conflict or maintenance
        S-->>API: HttpError 409
        API-->>UI: JSON error + code
        UI-->>U: Error message, nothing saved
    end
```

## 5. Sequence diagram — cancelling a booking

```mermaid
sequenceDiagram
    participant U as User
    participant UI as Bookings page
    participant API as Express router
    participant S as booking-service
    participant DB as SQLite

    U->>UI: Click Cancel on a confirmed booking
    UI->>API: POST /api/bookings/id/cancel
    API->>S: cancelBooking(id)
    S->>DB: UPDATE status = 'cancelled'
    DB-->>S: 1 row changed
    S->>DB: SELECT joined booking
    DB-->>S: Cancelled booking row
    S-->>API: Booking DTO
    API-->>UI: 200 OK
    UI-->>U: Status pill changes to cancelled
```

## 6. State machine diagrams

### Device lifecycle

```mermaid
stateDiagram-v2
    [*] --> available : seeded
    available --> maintenance : admin marks maintenance
    maintenance --> available : admin marks available
    maintenance --> maintenance : booking attempts rejected
```

### Booking lifecycle

```mermaid
stateDiagram-v2
    [*] --> confirmed : POST /api/bookings
    confirmed --> cancelled : POST /api/bookings/{id}/cancel
    cancelled --> [*] : terminal state
    confirmed --> confirmed : blocks conflicting slots
```

## 7. Deployment diagram

Development uses two servers with a proxy; production serves the built SPA and API from one Express process.

```mermaid
flowchart LR
    DevBrowser[Browser] -->|:5173| Vite[Vite dev server]
    Vite -->|proxy /api -> :3001| NodeDev[Node.js + Express]
    NodeDev --> SQLite[(data/bookings.db)]

    ProdBrowser[Browser] -->|:3001| NodeProd[Node.js + Express serving dist/]
    NodeProd --> SQLite2[(DATABASE_PATH)]
```

## 8. Traceability summary

| UML element | SRS requirement |
| --- | --- |
| Use cases UC01–UC02 | FR-01, FR-03–FR-07 |
| Use cases UC04–UC05 | FR-08, FR-09, FR-13 |
| Use case UC06 | FR-02, FR-12 |
| Device / Booking classes | §8 Data requirements |
| BookingService + ConflictService | FR-03–FR-05, FR-09–FR-11 |
| PricingService | FR-06, FR-07 |
| Booking sequence | FR-03, FR-14 |
| Cancellation sequence | FR-08, FR-09 |
| State machines | BR-02, BR-03, BR-05 |
