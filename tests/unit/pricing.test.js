import { describe, expect, it } from 'vitest';
import { calculatePrice, getDiscount } from '../../src/server/services/pricing.js';

describe('pricing rules', () => {
  it('charges the base rate for a one-hour session (TC-04)', () => {
    const price = calculatePrice({ hours: 1, hourlyRateCents: 600 });
    expect(price).toMatchObject({
      subtotalCents: 600,
      discountRate: 0,
      discountCents: 0,
      totalCents: 600,
    });
  });

  it('applies a 10% discount at exactly two hours (TC-05)', () => {
    const price = calculatePrice({ hours: 2, hourlyRateCents: 600 });
    expect(price.discountRate).toBe(0.1);
    expect(price.discountCents).toBe(120);
    expect(price.totalCents).toBe(1080);
  });

  it('does not discount a session just below two hours', () => {
    expect(getDiscount(1.99)).toEqual({ rate: 0, label: null });
    expect(calculatePrice({ hours: 1.99, hourlyRateCents: 600 }).totalCents).toBe(1194);
  });

  it('applies a 20% discount at exactly four hours', () => {
    const price = calculatePrice({ hours: 4, hourlyRateCents: 600 });
    expect(price.discountRate).toBe(0.2);
    expect(price.totalCents).toBe(1920);
  });

  it('rejects zero, negative and non-numeric hours (TC-08)', () => {
    expect(() => calculatePrice({ hours: 0, hourlyRateCents: 600 })).toThrow();
    expect(() => calculatePrice({ hours: -1, hourlyRateCents: 600 })).toThrow();
    expect(() => calculatePrice({ hours: 'abc', hourlyRateCents: 600 })).toThrow();
  });

  it('rejects an invalid hourly rate', () => {
    expect(() => calculatePrice({ hours: 1, hourlyRateCents: 0 })).toThrow();
  });

  it('rejects invalid hours when looking up a discount directly', () => {
    expect(() => getDiscount(0)).toThrow();
    expect(() => getDiscount(-1)).toThrow();
  });
});
