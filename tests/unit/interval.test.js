import { describe, expect, it } from 'vitest';
import { addHours, parseInterval } from '../../src/server/services/interval.js';

describe('interval helpers', () => {
  it('computes an ISO end timestamp from a start and duration', () => {
    expect(addHours('2026-12-01T10:00:00.000Z', 2)).toBe('2026-12-01T12:00:00.000Z');
  });

  it('rejects an invalid start timestamp', () => {
    expect(() => addHours('not-a-date', 1)).toThrow();
    expect(() => parseInterval({ startTime: 'not-a-date', endTime: '2026-12-01T12:00:00.000Z' })).toThrow();
  });

  it('rejects an invalid end timestamp', () => {
    expect(() => parseInterval({ startTime: '2026-12-01T10:00:00.000Z', endTime: 'bad' })).toThrow();
  });

  it('rejects durations above the 24-hour limit', () => {
    expect(() => addHours('2026-12-01T10:00:00.000Z', 25)).toThrow();
  });

  it('rejects a non-numeric duration', () => {
    expect(() => addHours('2026-12-01T10:00:00.000Z', 'abc')).toThrow();
  });
});
