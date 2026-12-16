import { parseInterval } from './interval.js';

/**
 * Detect whether a candidate interval overlaps any confirmed booking.
 * `[a, b)` semantics are used, so a booking that starts exactly when another
 * ends is accepted. Cancelled bookings never block a slot.
 *
 * @param {Array<{startTime: string, endTime: string, status?: string}>} existingBookings
 * @param {{startTime: string, endTime: string}} candidate
 * @returns {boolean} true when the candidate conflicts with a confirmed booking.
 */
export function hasConflict(existingBookings, candidate) {
  const { startMs, endMs } = parseInterval(candidate);

  return existingBookings.some((booking) => {
    if (booking.status && booking.status !== 'confirmed') return false;

    const interval = parseInterval({
      startTime: booking.startTime,
      endTime: booking.endTime,
    });

    return interval.startMs < endMs && interval.endMs > startMs;
  });
}
