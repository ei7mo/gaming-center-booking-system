# Gaming Center Booking System

A small full-stack web application for a gaming center. Customers can browse stations, reserve a device for a time slot, see the calculated price (including long-session discounts) and cancel a booking. An admin can inspect all reservations and take a device offline for maintenance.

The system was built to match the M1 planning documents: **documentation gap analysis** and **test plan**. It deliberately keeps the scope small so the business rules (conflict detection, pricing and cancellation) are easy to document and test.

## Features

- Browse devices with type, hourly rate and current status.
- Book an available device for a chosen start time and duration.
- Automatic rejection of overlapping bookings; back-to-back bookings are allowed.
- Transparent pricing: 10% off from 2 hours, 20% off from 4 hours.
- Cancel a booking, which immediately frees the device again.
- Admin panel to switch devices between `available` and `maintenance`.
- REST API documented with OpenAPI, unit/integration/E2E tests and CI.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, React Router |
| Backend | Node.js, Express 5 |
| Database | SQLite via the built-in `node:sqlite` module |
| Tests | Vitest, Supertest, Playwright, Vitest Coverage (v8) |
| Documentation | Markdown, Mermaid diagrams, OpenAPI 3.0 |

Node.js **22.5 or newer** is required because the project uses the built-in SQLite module. No native database package needs to be compiled.

## Quick start

```bash
npm install
npm run dev
```

- Web app: <http://localhost:5173>
- API: <http://localhost:3001/api/health>

The SQLite database is created at `data/bookings.db` and seeded with five sample devices on first run.

### Production-style run

```bash
npm run build
npm start
```

Express then serves both the built React app and the API on <http://localhost:3001>.

## Testing

```bash
npm test              # unit + integration tests
npm run test:coverage # coverage report in coverage/
npm run test:e2e      # Playwright browser tests (needs `npx playwright install chromium`)
```

The test suite covers the exact scenarios listed in the M1 test plan: overlapping slots, adjacent slots, the two-hour discount boundary, cancellation, maintenance devices and invalid durations.

## Business rules at a glance

| Rule | Behaviour |
| --- | --- |
| Conflict | A booking is rejected if `[start, end)` overlaps a confirmed booking. |
| Adjacency | A booking starting exactly when another ends is accepted. |
| Maintenance | Devices in `maintenance` status cannot be booked. |
| Pricing | `round(rate × hours)`, then subtract 10% at ≥ 2h or 20% at ≥ 4h. |
| Cancellation | Cancelled bookings are kept for history and no longer block a slot. |
| Duration | Must be greater than 0 and at most 24 hours. |

## Project structure

```text
src/client/        React application
src/server/        Express API, SQLite layer and pure business services
tests/unit/        Pricing and conflict unit tests
tests/integration/ Supertest API tests
tests/e2e/         Playwright browser journeys
docs/              SRS, SDD, API spec, guides and test documentation
docs/gap-analysis/ Documentation gap analysis and plan
data/              Local SQLite files (ignored by Git)
```

## Documentation

- [Software Requirements Specification](docs/srs.md)
- [Software Design Description](docs/design/sdd.md) · [UML diagrams](docs/design/uml.md)
- [OpenAPI specification](docs/api/openapi.yaml)
- [Installation guide](docs/installation.md)
- [User guide](docs/user-guide.md)
- [Developer guide](docs/dev-guide.md)
- [Documentation gap analysis](docs/gap-analysis/documentation-plan.md)
- [Test plan](docs/testing/test-plan.md) · [Test cases](docs/testing/test-cases.md)
- [Changelog](CHANGELOG.md)

## Out of scope

Online payment, external center-management integrations, mobile apps, notifications, advanced security testing and load/performance testing are intentionally excluded, as stated in the M1 plans.

## Academic use

Created as a reusable course project for the Software Documentation and Software Testing tracks.
