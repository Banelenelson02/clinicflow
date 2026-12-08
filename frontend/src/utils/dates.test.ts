import { describe, expect, it } from 'vitest';
import { johannesburgToday, bookingTimestamp, validDay, formatVisitTime } from './dates';

describe('Johannesburg dates', () => {
  it('uses the local date across midnight', () => {
    expect(johannesburgToday(new Date('2026-12-11T22:01:00Z'))).toBe('2026-12-12');
  });
  it('creates explicit SAST timestamps independent of browser timezone', () => {
    expect(bookingTimestamp('2026-12-12', '09:00')).toBe('2026-12-12T09:00:00+02:00');
    expect(formatVisitTime('2026-12-12T07:00:00Z')).toBe('09:00');
  });
  it('rejects impossible dates and times', () => {
    expect(validDay('2026-02-29')).toBe(false);
    expect(validDay('2028-02-29')).toBe(true);
    expect(() => bookingTimestamp('2026-12-12', '25:00')).toThrow();
  });
});
