import { HttpError } from '../errors.js';
import { parseId } from '../http-utils.js';
import { bookingDto, deviceDto } from '../serializers.js';
import { addHours } from './interval.js';
import { calculatePrice } from './pricing.js';
import { hasConflict } from './conflict.js';

const DEVICE_STATUSES = new Set(['available', 'maintenance']);
const BOOKING_STATUSES = new Set(['confirmed', 'cancelled']);

/** List all devices in a stable order. */
export function listDevices(db) {
  return db.prepare('SELECT * FROM devices ORDER BY id').all().map(deviceDto);
}

/** Fetch one device or throw a 404. */
export function getDevice(db, id) {
  const deviceId = parseId(id);
  const row = db.prepare('SELECT * FROM devices WHERE id = ?').get(deviceId);
  if (!row) throw new HttpError(404, 'Device not found.', 'NOT_FOUND');
  return deviceDto(row);
}

/** Change a device between 'available' and 'maintenance'. */
export function setDeviceStatus(db, id, status) {
  const deviceId = parseId(id);
  if (!DEVICE_STATUSES.has(status)) {
    throw new HttpError(
      400,
      "status must be either 'available' or 'maintenance'.",
      'VALIDATION_ERROR',
    );
  }

  const result = db
    .prepare('UPDATE devices SET status = ? WHERE id = ?')
    .run(status, deviceId);
  if (result.changes === 0) throw new HttpError(404, 'Device not found.', 'NOT_FOUND');

  return getDevice(db, deviceId);
}

/** List bookings with optional status/device filters. */
export function listBookings(db, { status, deviceId } = {}) {
  const clauses = [];
  const params = [];

  if (status !== undefined && status !== '') {
    if (!BOOKING_STATUSES.has(status)) {
      throw new HttpError(
        400,
        "status must be either 'confirmed' or 'cancelled'.",
        'VALIDATION_ERROR',
      );
    }
    clauses.push('b.status = ?');
    params.push(status);
  }

  if (deviceId !== undefined && deviceId !== '') {
    clauses.push('b.device_id = ?');
    params.push(parseId(deviceId));
  }

  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db.prepare(`
    SELECT b.*, d.name AS device_name
    FROM bookings b
    JOIN devices d ON d.id = b.device_id
    ${where}
    ORDER BY b.start_time DESC, b.id DESC
  `).all(...params);

  return rows.map(bookingDto);
}

/** Fetch one booking or throw a 404. */
export function getBooking(db, id) {
  const bookingId = parseId(id);
  const row = db.prepare(`
    SELECT b.*, d.name AS device_name
    FROM bookings b
    JOIN devices d ON d.id = b.device_id
    WHERE b.id = ?
  `).get(bookingId);

  if (!row) throw new HttpError(404, 'Booking not found.', 'NOT_FOUND');
  return bookingDto(row);
}

/** Price a session without persisting it, used by the booking form. */
export function quoteBooking(db, { deviceId, hours }) {
  const device = getDevice(db, deviceId);
  const price = calculatePrice({ hours, hourlyRateCents: device.hourlyRateCents });

  return {
    deviceId: device.id,
    deviceName: device.name,
    hourlyRateCents: device.hourlyRateCents,
    ...price,
  };
}

/**
 * Create a booking after validating the device, the interval and availability.
 * Conflicting or maintenance-blocked slots are rejected with HTTP 409.
 */
export function createBooking(db, input) {
  const device = getDevice(db, input.deviceId);
  if (device.status !== 'available') {
    throw new HttpError(
      409,
      `Device "${device.name}" is currently under maintenance.`,
      'DEVICE_UNAVAILABLE',
    );
  }

  const customerName = String(input.customerName ?? '').trim();
  if (!customerName) {
    throw new HttpError(400, 'customerName is required.', 'VALIDATION_ERROR');
  }

  const hours = Number(input.hours);
  const startTime = input.startTime;
  const endTime = addHours(startTime, hours);

  const confirmedBookings = db.prepare(`
    SELECT start_time AS startTime, end_time AS endTime, status
    FROM bookings
    WHERE device_id = ? AND status = 'confirmed'
  `).all(device.id);

  if (hasConflict(confirmedBookings, { startTime, endTime })) {
    throw new HttpError(
      409,
      'This time slot conflicts with an existing booking.',
      'BOOKING_CONFLICT',
    );
  }

  const price = calculatePrice({ hours, hourlyRateCents: device.hourlyRateCents });
  const result = db.prepare(`
    INSERT INTO bookings (
      device_id, customer_name, start_time, end_time, hours,
      subtotal_cents, discount_rate, discount_cents, total_cents
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    device.id,
    customerName,
    startTime,
    endTime,
    price.hours,
    price.subtotalCents,
    price.discountRate,
    price.discountCents,
    price.totalCents,
  );

  return getBooking(db, Number(result.lastInsertRowid));
}

/** Cancel a confirmed booking; a cancelled booking frees the device again. */
export function cancelBooking(db, id) {
  const bookingId = parseId(id);
  const result = db.prepare(`
    UPDATE bookings SET status = 'cancelled'
    WHERE id = ? AND status = 'confirmed'
  `).run(bookingId);

  if (result.changes === 0) {
    const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(bookingId);
    if (!existing) throw new HttpError(404, 'Booking not found.', 'NOT_FOUND');
    throw new HttpError(409, 'Booking is already cancelled.', 'ALREADY_CANCELLED');
  }

  return getBooking(db, bookingId);
}
