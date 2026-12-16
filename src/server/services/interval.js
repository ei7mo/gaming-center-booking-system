import { HttpError } from '../errors.js';

/**
 * Parse and validate an ISO-8601 interval.
 * Touching endpoints are valid; a zero or negative duration is not.
 *
 * @param {{startTime: string, endTime: string}} interval
 * @returns {{startMs: number, endMs: number, durationMs: number}}
 */
export function parseInterval({ startTime, endTime }) {
  const startMs = Date.parse(startTime);
  const endMs = Date.parse(endTime);

  if (!Number.isFinite(startMs) || !Number.isFinite(endMs)) {
    throw new HttpError(400, 'startTime and endTime must be valid ISO-8601 timestamps.', 'VALIDATION_ERROR');
  }
  if (endMs <= startMs) {
    throw new HttpError(400, 'The booking end time must be after the start time.', 'VALIDATION_ERROR');
  }

  return { startMs, endMs, durationMs: endMs - startMs };
}

/**
 * Build the end timestamp for a booking of `hours` length.
 * The 24-hour ceiling keeps a single booking inside one operational day.
 *
 * @param {string} startTime ISO-8601 start timestamp.
 * @param {number|string} hours Booking length in hours.
 * @returns {string} ISO-8601 end timestamp.
 */
export function addHours(startTime, hours) {
  const amount = Number(hours);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 24) {
    throw new HttpError(400, 'hours must be greater than 0 and at most 24.', 'VALIDATION_ERROR');
  }

  const startMs = Date.parse(startTime);
  if (!Number.isFinite(startMs)) {
    throw new HttpError(400, 'startTime must be a valid ISO-8601 timestamp.', 'VALIDATION_ERROR');
  }

  return new Date(startMs + amount * 3_600_000).toISOString();
}
