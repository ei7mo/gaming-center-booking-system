# Software Requirements Specification (SRS)

**System:** Gaming Center Booking System
**Version:** 0.1 · **Date:** 2026-11-24
**Standard:** ISO/IEC/IEEE 29148 (essential sections applied)

## 1. Introduction

### 1.1 Purpose

This specification defines the functional and non-functional requirements for a web application that manages device reservations in a gaming center. It is the reference for design, implementation, testing and user documentation.

### 1.2 Scope

The system allows customers to view devices, reserve an available device for a time interval, see the price before confirming, cancel a reservation, and view the schedule. Administrators can view all reservations and mark devices as available or under maintenance.

Explicitly out of scope: online payment, integration with external center-management software, native mobile applications, notifications, advanced security testing, and load/performance testing.

### 1.3 Definitions

| Term | Meaning |
| --- | --- |
| Device | A bookable station (PC, console or VR rig) with an hourly rate. |
| Booking | A reservation of one device for a half-open interval `[startTime, endTime)`. |
| Conflict | Two confirmed bookings for the same device whose intervals overlap. |
| Maintenance | Device state in which booking is blocked. |
| Discount | Reduction applied to the session subtotal for long sessions. |

## 2. Stakeholders and user classes

| Class | Description | Main interests |
| --- | --- | --- |
| Customer | Person reserving a station | See availability, book, see price, cancel |
| Administrator | Center staff | View schedule, manage device status |
| Developer / tester | Builds and verifies the system | Clear, testable requirements and stable API |
| Course instructor | Reviews deliverables | Traceable documentation and test evidence |

## 3. Overall description

### 3.1 Product perspective

A browser-based client (React) communicates over HTTP with a REST API (Express). The API persists devices and bookings in SQLite and contains all business rules in standalone JavaScript modules. Administrators use the same client with an additional panel; no separate login is implemented in this milestone.

### 3.2 Operating environment

- Node.js 22.5+ on Windows, Linux or macOS.
- Modern evergreen browsers for the React client.
- Local SQLite file; no external database service required.

### 3.3 Constraints and assumptions

- Money is stored and returned as integer cents.
- All timestamps exchanged with the API are ISO-8601 UTC strings; the UI converts local input to UTC.
- A single booking may last from more than 0 up to 24 hours.
- The seed dataset contains five devices; no device-creation UI is required in M1.
- Users are assumed to act honestly; authentication is outside scope.

## 4. Functional requirements

Requirements use **SHALL** for mandatory behaviour. Priority: H = high, M = medium.

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-01 | The system shall list all devices with name, type, hourly rate and status. | H | `GET /api/devices` returns the seeded devices; the UI shows them as cards. |
| FR-02 | The system shall expose the current status of each device as `available` or `maintenance`. | H | Status is visible in the UI and API; admin changes are reflected immediately. |
| FR-03 | A customer shall be able to create a booking by supplying device, customer name, start time and duration in hours. | H | `POST /api/bookings` with valid data returns `201` and a confirmed booking. |
| FR-04 | The system shall reject a booking that overlaps a confirmed booking for the same device. | H | Overlapping request returns `409` with code `BOOKING_CONFLICT`. |
| FR-05 | The system shall accept a booking that starts exactly when an existing booking ends. | H | Back-to-back request returns `201`. |
| FR-06 | The system shall calculate and display the price before confirmation. | H | `POST /api/bookings/quote` returns subtotal, discount and total without saving. |
| FR-07 | The system shall apply a 10% discount to sessions of at least 2 hours and 20% to sessions of at least 4 hours. | H | Unit tests verify the 1h, 2h and 4h boundaries. |
| FR-08 | A customer shall be able to cancel a confirmed booking. | M | `POST /api/bookings/{id}/cancel` sets status to `cancelled`. |
| FR-09 | A cancelled booking shall no longer block its time slot. | H | The same slot can be booked again after cancellation. |
| FR-10 | The system shall reject bookings for devices under maintenance. | H | Request returns `409` with code `DEVICE_UNAVAILABLE`. |
| FR-11 | The system shall reject durations that are zero, negative, non-numeric or greater than 24 hours. | H | Request returns `400` with code `VALIDATION_ERROR`. |
| FR-12 | An administrator shall be able to change a device between `available` and `maintenance`. | M | `PATCH /api/devices/{id}/status` persists the change. |
| FR-13 | The system shall list bookings, optionally filtered by status or device. | M | `GET /api/bookings?status=confirmed` returns only confirmed rows. |
| FR-14 | The system shall return errors as JSON with a human-readable message and stable code. | M | All `/api` errors share the `{ error, code }` shape. |
| FR-15 | The system shall provide a health endpoint for monitoring and test setup. | M | `GET /api/health` returns `{ status: "ok", ... }`. |

## 5. Business rules

| ID | Rule |
| --- | --- |
| BR-01 | Intervals use half-open semantics `[start, end)`; adjacent bookings do not conflict. |
| BR-02 | Only `confirmed` bookings participate in conflict detection. |
| BR-03 | A device in `maintenance` cannot be booked until an admin sets it back to `available`. |
| BR-04 | Price = `round(hourlyRateCents × hours)`; discount is rounded to the nearest cent and subtracted. |
| BR-05 | Cancellation is logical (status change), never a physical delete; history is preserved. |
| BR-06 | `hours` must be a finite number greater than 0 and at most 24. |

## 6. Non-functional requirements

| ID | Requirement | Measure |
| --- | --- | --- |
| NFR-01 | Testability | Business rules live in pure modules callable without HTTP or a database. |
| NFR-02 | Coverage | Line coverage of booking and pricing services ≥ 80% (`npm run test:coverage`). |
| NFR-03 | Reliability | A rejected booking never writes a row; verified by integration tests. |
| NFR-04 | Usability | A complete booking takes at most four form interactions from the device page. |
| NFR-05 | Portability | Runs on Windows, Linux and macOS with Node.js 22.5+. |
| NFR-06 | Maintainability | Public functions include JSDoc; code follows one module per responsibility. |
| NFR-07 | Data integrity | Foreign keys are enforced and monetary values are integers. |
| NFR-08 | Documentation consistency | API behaviour matches `docs/api/openapi.yaml`. |
| NFR-09 | Performance | Device list and booking queries complete locally in under 1 second for the demo dataset. |
| NFR-10 | Security (basic) | SQL parameters are used for all user values; JSON input is size-limited by Express defaults. Advanced security testing is out of scope. |

## 7. Use cases

### UC-01 — Book a device

**Actor:** Customer · **Priority:** High
**Precondition:** At least one device is `available`.

1. Customer opens the device page and selects an available device.
2. Customer enters name, start time and duration.
3. System displays a price quote (FR-06, FR-07).
4. Customer confirms.
5. System validates the interval, rejects conflicts and maintenance devices, then stores the booking (FR-03, FR-04, FR-10, FR-11).
6. System shows a confirmation and updates availability.

**Alternate flow:** If a conflict exists, the system shows the conflict message and stores nothing.

### UC-02 — Cancel a booking

**Actor:** Customer · **Priority:** Medium
1. Customer opens the Bookings page.
2. Customer selects `Cancel` on a confirmed booking.
3. System changes its status to `cancelled` and frees the slot (FR-08, FR-09).

### UC-03 — Manage device status

**Actor:** Administrator · **Priority:** Medium
1. Admin opens the Admin page.
2. Admin chooses `Mark maintenance` or `Mark available` for a device.
3. System persists the new status (FR-02, FR-12).

### UC-04 — View the schedule

**Actor:** Customer or Administrator · **Priority:** Medium
1. User opens the Bookings page and optionally selects a filter.
2. System lists matching bookings with device, customer, time, price and status (FR-13).

## 8. Data requirements

**Device:** `id`, `name`, `type`, `hourly_rate_cents`, `status`, `created_at`.
**Booking:** `id`, `device_id` (FK), `customer_name`, `start_time`, `end_time`, `hours`, `subtotal_cents`, `discount_rate`, `discount_cents`, `total_cents`, `status`, `created_at`.

## 9. Traceability matrix

Each requirement is linked to an actual implementation file/function and to one or more test cases from `docs/testing/test-cases.md`.

| Req ID | Requirement (summary) | Source / implementation (file / function) | Test case(s) | Status |
| --- | --- | --- | --- | --- |
| FR-01 | List devices | `src/server/routes/devices.js` (`createDevicesRouter`) -> `src/server/services/booking-service.js` (`listDevices`) | TC-01, TC-02 | Verified |
| FR-02 | Device status | `src/server/services/booking-service.js` (`setDeviceStatus`, `getDevice`) | TC-21, TC-26 | Verified |
| FR-03 | Create booking | `src/server/routes/bookings.js` (`POST /api/bookings`) -> `booking-service.js` (`createBooking`) | TC-03, TC-20, TC-25 | Verified |
| FR-04 | Reject overlapping booking | `src/server/services/conflict.js` (`hasConflict`) used by `createBooking` | TC-04, TC-06 | Verified |
| FR-05 | Allow adjacent booking | `src/server/services/conflict.js` (`hasConflict`, half-open `[start,end)`) | TC-05 | Verified |
| FR-06 | Price quote before confirmation | `src/server/routes/bookings.js` (`POST /api/bookings/quote`) -> `booking-service.js` (`quoteBooking`) | TC-09, TC-14 | Verified |
| FR-07 | Discount tiers (10%/20%) | `src/server/services/pricing.js` (`getDiscount`, `calculatePrice`, `DISCOUNT_TIERS`) | TC-09, TC-10, TC-11, TC-12, TC-13 | Verified |
| FR-08 | Cancel booking | `src/server/services/booking-service.js` (`cancelBooking`) | TC-15, TC-16, TC-25 | Verified |
| FR-09 | Cancelled slot is free | `src/server/services/conflict.js` ignores `cancelled`; `cancelBooking` preserves row | TC-07, TC-15 | Verified |
| FR-10 | Block maintenance devices | `src/server/services/booking-service.js` (`createBooking` checks `device.status`) | TC-08 | Verified |
| FR-11 | Validate duration (0 < hours <= 24) | `src/server/services/interval.js` (`addHours`); `pricing.js` (`getDiscount`) | TC-17, TC-18, TC-19 | Verified |
| FR-12 | Admin changes device status | `src/server/routes/devices.js` (`PATCH /:id/status`) -> `setDeviceStatus` | TC-21, TC-22, TC-26 | Verified |
| FR-13 | List/filter bookings | `src/server/services/booking-service.js` (`listBookings`) | TC-23 | Verified |
| FR-14 | JSON error shape `{error,code}` | `src/server/app.js` (error handler); `src/server/errors.js` (`HttpError`) | TC-02, TC-16, TC-17, TC-22, TC-24 | Verified |
| FR-15 | Health endpoint | `src/server/app.js` (`GET /api/health`) | Integration smoke (health test) | Verified |
| BR-01 | Half-open interval | `src/server/services/conflict.js`, `interval.js` | TC-05 | Verified |
| BR-02 | Only confirmed conflicts | `src/server/services/conflict.js` (`booking.status !== 'confirmed'`) | TC-07 | Verified |
| BR-03 | Maintenance cannot be booked | `src/server/services/booking-service.js` (`DEVICE_UNAVAILABLE`) | TC-08 | Verified |
| BR-04 | Integer-cent pricing | `src/server/services/pricing.js` (`Math.round`) | TC-09, TC-10, TC-11, TC-12, TC-13 | Verified |
| BR-05 | Logical cancellation | `src/server/services/booking-service.js` (`UPDATE bookings SET status='cancelled'`) | TC-15, TC-16 | Verified |
| BR-06 | Hours > 0 and <= 24 | `src/server/services/interval.js` (`addHours`) | TC-17, TC-18, TC-19 | Verified |
| NFR-01 | Testable pure rules | `services/pricing.js`, `conflict.js`, `interval.js` (no HTTP/DB) | Vitest unit suites | Verified |
| NFR-02 | Coverage >= 80% | `vitest.config.js` coverage settings | `npm run test:coverage` (96.47% stmts) | Verified |
| NFR-03 | No row on rejected booking | `booking-service.js` validates before insert | TC-04, TC-08, TC-17 | Verified |
| NFR-04 | Usability (<= 4 interactions) | `src/client/pages/DevicesPage.jsx`, `BookingForm.jsx` | TC-25, TC-27 | Verified |
| NFR-05 | Portability (Node 22.5+) | `package.json` engines, `node:sqlite` usage | CI run on Node 24 | Verified |
| NFR-06 | Maintainable modules/JSDoc | `src/server/services/*`, `src/server/app.js` | Code review checklist | Verified |
| NFR-07 | Data integrity | `src/server/db.js` (FK/constraints), integer cents | TC-17, DB tests | Verified |
| NFR-08 | OpenAPI matches API | `docs/api/openapi.yaml` | API integration tests | Verified |
| NFR-09 | Local response < 1s | SQLite local + simple queries | Smoke/manual | Verified |
| NFR-10 | Basic SQL safety / JSON limit | Prepared statements in `booking-service.js`; Express JSON defaults | TC-24, integration suite | Verified |

## 10. Dependencies

React, Express, Vite, Vitest, Supertest, Playwright and the Node.js built-in `node:sqlite` module. No external paid services are required.

## 11. Review and verification

- Every FR/NFR/BR was extracted from the implemented system (routes, services, DB schema, UI) and checked against existing tests.
- Automated verification on 2026-12-05: `npm test` passed (39/39) and `npm run test:e2e` passed (2/2).
- Coverage evidence: `npm run test:coverage` reported 96.47% statements / 85.58% branches / 100% functions / 99.36% lines.

## 12. Revision history

| Version | Date | Author | Change |
| --- | --- | --- | --- |
| 0.1 | 2026-11-24 | ???? | Initial SRS draft for M1 reference implementation. |
| 1.0 | 2026-12-08 | ???? | M2 submission version: clarified IDs, expanded traceability to 31 requirements, linked each requirement to actual code/test evidence. |

## 13. Contribution table

| Member | Role | Contribution | % |
| --- | --- | --- | --- |
| ???? | Requirements analyst / developer / tester / document owner | Extracted requirements from actual system, wrote FR/BR/NFR, built traceability matrix, verified against code and tests, prepared Markdown/Word submission | 100% |
