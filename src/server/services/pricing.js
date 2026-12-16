import { HttpError } from '../errors.js';

/**
 * Discount tiers, checked from the longest session down.
 * A session of exactly 2 hours receives 10%; exactly 4 hours receives 20%.
 */
export const DISCOUNT_TIERS = Object.freeze([
  Object.freeze({ minHours: 4, rate: 0.2, label: 'Long session (20%)' }),
  Object.freeze({ minHours: 2, rate: 0.1, label: 'Extended session (10%)' }),
]);

/**
 * Find the discount rate that applies to a session length.
 *
 * @param {number} hours Session length in hours.
 * @returns {{rate: number, label: string|null}} Applicable discount.
 */
export function getDiscount(hours) {
  const amount = Number(hours);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new HttpError(400, 'hours must be a positive number.', 'VALIDATION_ERROR');
  }

  const tier = DISCOUNT_TIERS.find((candidate) => amount >= candidate.minHours);
  return tier
    ? { rate: tier.rate, label: tier.label }
    : { rate: 0, label: null };
}

/**
 * Calculate the price of a session. All amounts are integer cents.
 *
 * @param {{hours: number, hourlyRateCents: number}} input
 * @returns {{hours: number, hourlyRateCents: number, subtotalCents: number,
 *   discountRate: number, discountLabel: string|null, discountCents: number,
 *   totalCents: number}}
 */
export function calculatePrice({ hours, hourlyRateCents }) {
  const amount = Number(hours);
  const rate = Number(hourlyRateCents);

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new HttpError(400, 'hours must be a positive number.', 'VALIDATION_ERROR');
  }
  if (!Number.isFinite(rate) || rate <= 0) {
    throw new HttpError(400, 'hourlyRateCents must be a positive number.', 'VALIDATION_ERROR');
  }

  const { rate: discountRate, label } = getDiscount(amount);
  const subtotalCents = Math.round(rate * amount);
  const discountCents = Math.round(subtotalCents * discountRate);

  return {
    hours: amount,
    hourlyRateCents: rate,
    subtotalCents,
    discountRate,
    discountLabel: label,
    discountCents,
    totalCents: subtotalCents - discountCents,
  };
}
