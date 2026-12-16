# Developer Guide

## 1. Getting started

See the [installation guide](installation.md) for setup. The short version:

```bash
npm install
npm run dev
```

## 2. Repository layout

```text
index.html                 Vite entry HTML
vite.config.js             Dev proxy (:5173 -> API :3001) and build settings
vitest.config.js           Unit/integration test and coverage configuration
playwright.config.js       E2E browser configuration and web server
src/
  client/
    main.jsx               React root
    App.jsx                Navigation and routes
    api.js                 Fetch wrapper, money/date formatting helpers
    pages/                 DevicesPage, BookingsPage, AdminPage
    components/            DeviceCard, BookingForm
    styles.css             Design system and responsive layout
  server/
    index.js               Process entry point, HTTP listener, shutdown hooks
    app.js                 Express app factory and error middleware
    db.js                  SQLite connection, schema and seed data
    errors.js              HttpError
    http-utils.js          Route id parsing
    serializers.js         Database rows -> API DTOs
    routes/                devices.js, bookings.js (thin HTTP adapters)
    services/              interval.js, conflict.js, pricing.js, booking-service.js
tests/
  unit/                    Pure business-rule tests
  integration/             Supertest API tests with in-memory SQLite
  e2e/                     Playwright user journeys
docs/                      SRS, SDD, API spec and all guides
```

## 3. Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Run API (watch mode) and Vite concurrently |
| `npm run dev:server` | API only on port 3001 |
| `npm run dev:client` | Vite only on port 5173 |
| `npm run build` | Build React into `dist/` |
| `npm start` | Run API and serve `dist/` on port 3001 |
| `npm test` | Unit + integration tests once |
| `npm run test:watch` | Vitest watch mode |
| `npm run test:coverage` | Coverage report (v8) |
| `npm run test:e2e` | Playwright tests |

## 4. Configuration

Copy `.env.example` to `.env` if you want to change defaults (Express itself does not auto-load `.env`; export the variables or pass them in your shell/CI).

| Variable | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3001` | API / production server port |
| `DATABASE_PATH` | `data/bookings.db` | SQLite file, resolved from project root |
| `SEED_DATABASE` | `true` | Set to `false` for an empty database |

Example:

```bash
$env:DATABASE_PATH = 'data/test.db'; npm run dev:server   # PowerShell
```

## 5. Architecture rules

1. **Business logic stays pure.** Pricing and conflict functions take values, not requests, and throw `HttpError` for invalid input. Do not call `res` from a service.
2. **Routes are thin.** Parse ids with `parseId`, call one service function, send the DTO.
3. **Inject the database.** Every test builds the app with `createApp({ db: openDatabase(':memory:') })`.
4. **No SQL string interpolation.** Always use `?` parameters.
5. **Money is cents.** Format for display only in the client (`formatMoney`).
6. **Time is ISO UTC in the API.** Convert with `new Date(localValue).toISOString()` in the client.

## 6. JSDoc convention

Every exported function has a JSDoc block describing parameters and return value:

```js
/**
 * Calculate the price of a session. All amounts are integer cents.
 *
 * @param {{hours: number, hourlyRateCents: number}} input
 * @returns {{subtotalCents: number, discountCents: number, totalCents: number}}
 */
export function calculatePrice({ hours, hourlyRateCents }) { /* ... */ }
```

## 7. Adding a new endpoint

1. Implement the operation in `src/server/services/booking-service.js` (or a new service module) and throw `HttpError` for expected failures.
2. Add the route in `src/server/routes/bookings.js` or `devices.js`.
3. Add a request/response definition to [openapi.yaml](api/openapi.yaml).
4. Add an integration test in `tests/integration/api.test.js`.
5. If the UI uses it, add a method to `src/client/api.js`.
6. Update the SRS requirement and traceability matrix if behaviour changed.

## 8. Testing workflow

```bash
npm test                       # fast feedback while coding
npm run test:coverage          # must keep booking/pricing coverage >= 80%
npx playwright install chromium # one-time browser install
npm run test:e2e               # full browser journeys
```

Integration tests use `:memory:` databases, so they never touch `data/bookings.db`. The E2E web server also uses a fresh in-memory database and port 3100 by default, so every run starts clean.

## 9. Git workflow

- Create a branch per change: `feature/quote-endpoint`, `docs/srs-update`.
- Keep commits focused and reference the requirement or test id in the message.
- Open a pull request; another team member reviews docs and code before merge.
- Update [CHANGELOG.md](../CHANGELOG.md) for user-visible changes.

## 10. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `node:sqlite` import fails | Node.js is older than 22.5; upgrade Node. |
| API changes are invisible in the browser | Check the Vite proxy target and that the API is running on 3001. |
| E2E tests cannot find a browser | Run `npx playwright install chromium`. |
| Bookings from a previous run interfere | E2E uses an in-memory database; restart the run to reset it. |
