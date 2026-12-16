import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_DEVICES } from './seed.js';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** Resolve the configured database path relative to the project root. */
export function defaultDatabasePath() {
  if (!process.env.DATABASE_PATH) return path.join(projectRoot, 'data', 'bookings.db');
  if (process.env.DATABASE_PATH === ':memory:') return ':memory:';
  return path.resolve(projectRoot, process.env.DATABASE_PATH);
}

/**
 * Open (or create) the SQLite database, apply the schema and optionally seed it.
 * Passing ':memory:' gives each test suite a clean, isolated database.
 *
 * @param {string} [filename] SQLite filename or ':memory:'.
 * @param {{seed?: boolean}} [options] Set seed to false for an empty database.
 * @returns {DatabaseSync}
 */
export function openDatabase(filename = defaultDatabasePath(), { seed = true } = {}) {
  if (filename !== ':memory:') {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
  }

  const db = new DatabaseSync(filename);

  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS devices (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL,
      hourly_rate_cents INTEGER NOT NULL CHECK (hourly_rate_cents > 0),
      status TEXT NOT NULL DEFAULT 'available'
        CHECK (status IN ('available', 'maintenance')),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      device_id INTEGER NOT NULL REFERENCES devices(id) ON DELETE RESTRICT,
      customer_name TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      hours REAL NOT NULL CHECK (hours > 0),
      subtotal_cents INTEGER NOT NULL,
      discount_rate REAL NOT NULL DEFAULT 0,
      discount_cents INTEGER NOT NULL DEFAULT 0,
      total_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE INDEX IF NOT EXISTS idx_bookings_device_time
      ON bookings(device_id, start_time, end_time);
  `);

  if (seed && process.env.SEED_DATABASE !== 'false') {
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM devices').get();
    if (count === 0) {
      const insert = db.prepare(`
        INSERT INTO devices (name, type, hourly_rate_cents, status)
        VALUES (?, ?, ?, ?)
      `);
      for (const device of SEED_DEVICES) {
        insert.run(device.name, device.type, device.hourlyRateCents, device.status);
      }
    }
  }

  return db;
}

/** Close the connection so tests and shutdown hooks do not leak handles. */
export function closeDatabase(db) {
  if (db) db.close();
}
