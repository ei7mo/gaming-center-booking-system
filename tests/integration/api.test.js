import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { closeDatabase, openDatabase } from '../../src/server/db.js';
import { createApp } from '../../src/server/app.js';

const START = '2026-12-01T10:00:00.000Z';
let db;
let app;

beforeEach(() => {
  db = openDatabase(':memory:');
  app = createApp({ db });
});

afterEach(() => {
  closeDatabase(db);
});

async function book(overrides = {}) {
  return request(app).post('/api/bookings').send({
    deviceId: 1,
    customerName: 'Test Player',
    startTime: START,
    hours: 2,
    ...overrides,
  });
}

describe('health and devices API', () => {
  it('reports a healthy service', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('lists the seeded devices including a maintenance one', async () => {
    const response = await request(app).get('/api/devices');
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(5);
    expect(response.body.some((device) => device.status === 'maintenance')).toBe(true);
  });

  it('gets a single device and rejects a non-numeric id', async () => {
    const found = await request(app).get('/api/devices/1');
    expect(found.status).toBe(200);
    expect(found.body.name).toBe('NEXUS PC-01');

    const invalid = await request(app).get('/api/devices/abc');
    expect(invalid.status).toBe(400);
    expect(invalid.body.code).toBe('VALIDATION_ERROR');
  });

  it('rejects an unknown status when updating a device', async () => {
    const response = await request(app)
      .patch('/api/devices/1/status')
      .send({ status: 'broken' });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('serves a built SPA when a static directory is configured', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gcbs-static-'));
    fs.writeFileSync(path.join(dir, 'index.html'), '<h1>SPA fallback</h1>');

    try {
      const staticApp = createApp({ db, serveStatic: dir });
      const response = await request(staticApp).get('/bookings');
      expect(response.status).toBe(200);
      expect(response.text).toContain('SPA fallback');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('booking API', () => {
  it('creates a booking and applies the two-hour discount', async () => {
    const response = await book();
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      deviceName: 'NEXUS PC-01',
      customerName: 'Test Player',
      status: 'confirmed',
      hours: 2,
      discountRate: 0.1,
      totalCents: 1080,
    });
    expect(response.body.endTime).toBe('2026-12-01T12:00:00.000Z');
  });

  it('refuses an overlapping booking (TC-02)', async () => {
    await book();
    const conflict = await book({
      startTime: '2026-12-01T11:00:00.000Z',
      hours: 1,
    });
    expect(conflict.status).toBe(409);
    expect(conflict.body.code).toBe('BOOKING_CONFLICT');
  });

  it('accepts back-to-back bookings (TC-03)', async () => {
    await book();
    const adjacent = await book({
      startTime: '2026-12-01T12:00:00.000Z',
      hours: 1,
    });
    expect(adjacent.status).toBe(201);
  });

  it('refuses to book a device under maintenance (TC-07)', async () => {
    const response = await book({ deviceId: 5, hours: 1 });
    expect(response.status).toBe(409);
    expect(response.body.code).toBe('DEVICE_UNAVAILABLE');
  });

  it('refuses zero or negative duration (TC-08)', async () => {
    expect((await book({ hours: 0 })).status).toBe(400);
    expect((await book({ hours: -2 })).status).toBe(400);
  });

  it('requires a customer name', async () => {
    const response = await book({ customerName: '   ' });
    expect(response.status).toBe(400);
  });

  it('frees a slot after cancellation (TC-06)', async () => {
    const created = await book();
    const cancelled = await request(app).post(`/api/bookings/${created.body.id}/cancel`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.status).toBe('cancelled');

    const confirmed = await request(app).get('/api/bookings?status=confirmed');
    expect(confirmed.body).toHaveLength(0);

    const rebooked = await book();
    expect(rebooked.status).toBe(201);
  });

  it('returns a quote without creating a booking', async () => {
    const response = await request(app)
      .post('/api/bookings/quote')
      .send({ deviceId: 1, hours: 4 });
    expect(response.status).toBe(200);
    expect(response.body.totalCents).toBe(1920);

    const bookings = await request(app).get('/api/bookings');
    expect(bookings.body).toHaveLength(0);
  });

  it('blocks a slot after an admin marks the device for maintenance', async () => {
    const updated = await request(app)
      .patch('/api/devices/1/status')
      .send({ status: 'maintenance' });
    expect(updated.status).toBe(200);

    const response = await book({ hours: 1 });
    expect(response.status).toBe(409);
  });

  it('gets a single booking', async () => {
    const created = await book();
    const response = await request(app).get(`/api/bookings/${created.body.id}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(created.body.id);
  });

  it('filters bookings by status and device', async () => {
    await book();
    await book({ deviceId: 2, customerName: 'Second Player' });

    const byDevice = await request(app).get('/api/bookings?deviceId=2');
    expect(byDevice.body).toHaveLength(1);
    expect(byDevice.body[0].deviceName).toBe('NEXUS PC-02');

    const cancelled = await request(app).get('/api/bookings?status=cancelled');
    expect(cancelled.body).toHaveLength(0);

    const invalidStatus = await request(app).get('/api/bookings?status=unknown');
    expect(invalidStatus.status).toBe(400);

    const invalidDevice = await request(app).get('/api/bookings?deviceId=abc');
    expect(invalidDevice.status).toBe(400);
  });

  it('rejects cancelling the same booking twice', async () => {
    const created = await book();
    await request(app).post(`/api/bookings/${created.body.id}/cancel`);

    const second = await request(app).post(`/api/bookings/${created.body.id}/cancel`);
    expect(second.status).toBe(409);
    expect(second.body.code).toBe('ALREADY_CANCELLED');
  });

  it('returns 404 for missing resources and unknown endpoints', async () => {
    expect((await request(app).get('/api/bookings/9999')).status).toBe(404);
    expect((await request(app).get('/api/unknown')).status).toBe(404);
  });
});
