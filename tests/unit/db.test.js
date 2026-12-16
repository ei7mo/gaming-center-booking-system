import { afterEach, describe, expect, it } from 'vitest';
import { defaultDatabasePath, openDatabase, closeDatabase } from '../../src/server/db.js';

const originalPath = process.env.DATABASE_PATH;
const originalSeed = process.env.SEED_DATABASE;

afterEach(() => {
  if (originalPath === undefined) delete process.env.DATABASE_PATH;
  else process.env.DATABASE_PATH = originalPath;

  if (originalSeed === undefined) delete process.env.SEED_DATABASE;
  else process.env.SEED_DATABASE = originalSeed;
});

describe('database configuration', () => {
  it('uses the default database path when none is configured', () => {
    delete process.env.DATABASE_PATH;
    expect(defaultDatabasePath()).toMatch(/data[\\/]bookings\.db$/);
  });

  it('uses the configured database path', () => {
    process.env.DATABASE_PATH = 'custom/booking-data.db';
    expect(defaultDatabasePath()).toMatch(/custom[\\/]booking-data\.db$/);
  });

  it('keeps the special in-memory value intact', () => {
    process.env.DATABASE_PATH = ':memory:';
    expect(defaultDatabasePath()).toBe(':memory:');
  });

  it('can open an empty in-memory database without seeding', () => {
    process.env.SEED_DATABASE = 'false';
    const db = openDatabase(':memory:');
    try {
      const { count } = db.prepare('SELECT COUNT(*) AS count FROM devices').get();
      expect(count).toBe(0);
    } finally {
      closeDatabase(db);
    }
  });
});
