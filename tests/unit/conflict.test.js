import { describe, expect, it } from 'vitest';
import { hasConflict } from '../../src/server/services/conflict.js';

const base = {
  startTime: '2026-11-24T10:00:00.000Z',
  endTime: '2026-11-24T12:00:00.000Z',
  status: 'confirmed',
};

describe('booking conflict detection', () => {
  it('rejects an overlapping booking (TC-02)', () => {
    const candidate = {
      startTime: '2026-11-24T11:00:00.000Z',
      endTime: '2026-11-24T13:00:00.000Z',
    };
    expect(hasConflict([base], candidate)).toBe(true);
  });

  it('rejects a booking fully contained inside an existing one', () => {
    const candidate = {
      startTime: '2026-11-24T10:30:00.000Z',
      endTime: '2026-11-24T11:00:00.000Z',
    };
    expect(hasConflict([base], candidate)).toBe(true);
  });

  it('accepts a booking that starts exactly when another ends (TC-03)', () => {
    const candidate = {
      startTime: '2026-11-24T12:00:00.000Z',
      endTime: '2026-11-24T13:00:00.000Z',
    };
    expect(hasConflict([base], candidate)).toBe(false);
  });

  it('ignores cancelled bookings when checking availability', () => {
    const candidate = {
      startTime: '2026-11-24T11:00:00.000Z',
      endTime: '2026-11-24T11:30:00.000Z',
    };
    expect(hasConflict([{ ...base, status: 'cancelled' }], candidate)).toBe(false);
  });

  it('rejects invalid intervals', () => {
    expect(() => hasConflict([], {
      startTime: '2026-11-24T12:00:00.000Z',
      endTime: '2026-11-24T11:00:00.000Z',
    })).toThrow();
  });
});
