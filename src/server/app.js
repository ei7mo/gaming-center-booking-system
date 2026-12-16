import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { HttpError } from './errors.js';
import { openDatabase } from './db.js';
import { createDevicesRouter } from './routes/devices.js';
import { createBookingsRouter } from './routes/bookings.js';

/**
 * Build the Express application. Injecting a database keeps integration tests
 * isolated from the real data file.
 *
 * @param {{db?: import('node:sqlite').DatabaseSync, serveStatic?: string|null}} [options]
 *   `serveStatic` is an optional path to a built SPA directory (for example `dist/`).
 * @returns {import('express').Express}
 */
export function createApp({ db = openDatabase(), serveStatic = null } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'gaming-center-booking-system',
      time: new Date().toISOString(),
    });
  });

  app.use('/api/devices', createDevicesRouter(db));
  app.use('/api/bookings', createBookingsRouter(db));
  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Endpoint not found.', code: 'NOT_FOUND' });
  });

  if (serveStatic && fs.existsSync(path.join(serveStatic, 'index.html'))) {
    app.use(express.static(serveStatic));
    app.use((req, res) => res.sendFile(path.join(serveStatic, 'index.html')));
  }

  // Central error handler: one JSON shape for both expected and unexpected errors.
  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);

    const status = err instanceof HttpError ? err.status : (err.status || 500);
    const message = err instanceof HttpError ? err.message : 'Internal server error.';
    if (status >= 500) console.error(err);

    res.status(status).json({
      error: message,
      ...(err.code ? { code: err.code } : {}),
    });
  });

  return app;
}
