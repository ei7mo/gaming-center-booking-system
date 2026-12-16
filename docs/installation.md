# Installation and Setup Guide

## 1. Prerequisites

- **Node.js 22.5 or newer** (the project uses the built-in `node:sqlite` module). Check with `node --version`.
- **npm 10+** (ships with Node).
- A modern browser (Chrome, Edge, Firefox or Safari).
- Optional: Playwright browsers if you plan to run E2E tests.

No database server, compiler or native SQLite package is required.

## 2. Install dependencies

```powershell
cd D:\Github\gaming-center-booking-system
npm install
```

## 3. Development run

```powershell
npm run dev
```

This starts two processes:

| Service | URL | Purpose |
| --- | --- | --- |
| Vite web client | http://localhost:5173 | React UI with hot reload |
| Express API | http://localhost:3001/api/health | REST endpoints and SQLite |

Vite proxies `/api` requests to port 3001, so the browser only talks to port 5173 during development.

On first start the API creates `data/bookings.db` and inserts five sample devices. To start with an empty database, export `SEED_DATABASE=false` before running the server.

## 4. Production-style run

```powershell
npm run build
npm start
```

Express serves the compiled React app and the API together at <http://localhost:3001>. Set `PORT` to use a different port.

## 5. Database configuration

| Variable | Default | Notes |
| --- | --- | --- |
| `DATABASE_PATH` | `data/bookings.db` | Relative paths resolve from the project root; `:memory:` is allowed for tests. |
| `SEED_DATABASE` | `true` | `false` skips inserting sample devices. |

PowerShell example:

```powershell
$env:PORT = 4000
$env:DATABASE_PATH = 'data/demo.db'
npm run build
npm start
```

To reset the demo data, stop the server, delete `data/bookings.db` and start again.

## 6. Verification

```powershell
npm test
npm run test:coverage
```

Expected: all unit and integration tests pass and booking/pricing coverage is at least 80%.

For browser tests (one-time browser download, then run):

```powershell
npx playwright install chromium
npm run test:e2e
```

## 7. Troubleshooting

| Problem | Solution |
| --- | --- |
| `The module 'node:sqlite' is not available` | Upgrade to Node.js 22.5+. |
| Port 3001 already in use | Set `PORT` to another value and update Vite's proxy target in `vite.config.js`. |
| Empty device list after startup | The seed was disabled; set `SEED_DATABASE=true` and recreate the database. |
| `ECONNREFUSED` in the browser | Start the API (`npm run dev:server`) before using the Vite client. |
| E2E server conflicts with a running app | Stop services on port 3100 or set `E2E_PORT`. |
