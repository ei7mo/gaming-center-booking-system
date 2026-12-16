# Test Cases

Status legend: **Automated** = implemented in the repository; **Manual** = exploratory checklist.
Priority: **H** (high) / **M** (medium). SRS ids refer to [srs.md](../srs.md).

| ID | Title | Preconditions | Steps | Expected result | Type | Priority | SRS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TC-01 | Book an available device | Device 1 is `available` | POST `/api/bookings` with device 1, name, start 10:00, hours 1 | 201; status `confirmed`; price equals base rate | Automated | H | FR-03, FR-01 |
| TC-02 | Reject an overlapping booking | Booking 10:00–12:00 exists | POST a booking 11:00–12:00 for the same device | 409, code `BOOKING_CONFLICT`; no row saved | Automated | H | FR-04 |
| TC-03 | Accept back-to-back bookings | Booking 10:00–12:00 exists | POST a booking 12:00–13:00 | 201; no conflict reported | Automated | H | FR-05 |
| TC-04 | One-hour price has no discount | Device rate 600 cents | Price 1 hour | subtotal 600, discount 0, total 600 | Automated | H | FR-06 |
| TC-05 | Exactly two hours gets 10% | Device rate 600 cents | Price 2 hours | subtotal 1200, discount 120, total 1080 | Automated | H | FR-07 |
| TC-06 | Cancel a booking frees the slot | Confirmed booking exists | POST `/api/bookings/{id}/cancel`, then book the same slot | Status `cancelled`; re-booking returns 201 | Automated | H | FR-08, FR-09 |
| TC-07 | Reject booking a maintenance device | Device 5 is `maintenance` | POST a booking for device 5 | 409, code `DEVICE_UNAVAILABLE` | Automated | H | FR-10 |
| TC-08 | Reject zero, negative and invalid duration | Device 1 available | POST with hours `0`, `-2`, `abc` and `25` | 400, code `VALIDATION_ERROR` | Automated | H | FR-11 |
| TC-09 | Admin changes device status | Device 1 is `available` | PATCH `/api/devices/1/status` with `maintenance`; list devices | Device status is `maintenance` in API and UI | Automated | M | FR-02, FR-12 |
| TC-10 | Four hours gets 20% discount | Device rate 600 cents | POST quote for 4 hours | subtotal 2400, discount 480, total 1920 | Automated | H | FR-07 |
| TC-11 | Contained interval is a conflict | Booking 10:00–12:00 exists | POST booking 10:30–11:00 | 409, code `BOOKING_CONFLICT` | Automated | H | FR-04 |
| TC-12 | Cancelled booking does not conflict | Booking is `cancelled` | Run conflict check against its interval | No conflict; slot bookable | Automated | H | FR-09 |
| TC-13 | Quote does not create a booking | Empty booking list | POST `/api/bookings/quote` for 2 hours | 200 with price; booking list still empty | Automated | M | FR-06 |
| TC-14 | Unknown resource returns JSON 404 | — | GET `/api/bookings/9999` and `/api/unknown` | 404 with `{ error, code: "NOT_FOUND" }` | Automated | M | FR-14 |
| TC-15 | E2E booking and cancellation | App running with clean E2E DB | Fill the form, confirm, open Bookings, click Cancel | Confirmation then cancellation messages visible | Automated (Playwright) | H | FR-03, FR-08 |
| TC-16 | E2E admin status toggle | App running | On Admin page, mark PC-02 maintenance then available | Status pill changes both times | Automated (Playwright) | M | FR-12 |
| TC-17 | Exploratory UI check | App running | Try unusual times, empty name, rapid clicks, narrow window | Clear errors, no broken layout, no duplicate bookings | Manual | M | FR-03, NFR-04 |
| TC-18 | Invalid status value | — | PATCH device status with `broken` | 400, code `VALIDATION_ERROR` | Automated | M | FR-14 |

## Automation locations

| Area | File |
| --- | --- |
| Pricing rules (TC-04, TC-05, TC-10, TC-08) | `tests/unit/pricing.test.js` |
| Conflict rules (TC-02, TC-03, TC-11, TC-12) | `tests/unit/conflict.test.js` |
| Interval and database configuration boundaries | `tests/unit/interval.test.js`, `tests/unit/db.test.js` |
| API rules (TC-01, TC-02, TC-03, TC-06–TC-14, TC-18) | `tests/integration/api.test.js` |
| Browser journeys (TC-15, TC-16) | `tests/e2e/booking.spec.js` |

## Defect report template

| Field | Example |
| --- | --- |
| ID | BUG-001 |
| Title | Two-hour booking charged full price |
| Severity / Priority | Critical / High |
| Environment | Windows, Node 24, Chrome |
| Steps to reproduce | Quote 2 hours for device 1 |
| Expected / Actual | 10% discount / no discount |
| Linked test case | TC-05 |
| Status | Open → Fixed → Verified → Closed |
