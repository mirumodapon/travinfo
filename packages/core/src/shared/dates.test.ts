import { describe, expect, it } from 'vitest';
import { addDays, diffDays, isIsoDate, isTimeZone, zonedNow } from './dates.js';

describe('dates', () => {
  it('validates calendar dates', () => {
    expect(isIsoDate('2028-02-29')).toBe(true);
    expect(isIsoDate('2026-02-29')).toBe(false);
    expect(isIsoDate('2026-13-01')).toBe(false);
    expect(isIsoDate('2026-1-01')).toBe(false);
  });

  it('adds and diffs days across months, years and leap days', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(diffDays('2027-01-01', '2026-12-31')).toBe(1);
    expect(diffDays('2028-03-01', '2028-02-28')).toBe(2);
    expect(diffDays('2026-11-20', '2026-11-20')).toBe(0);
  });

  it('reads the date and time in another time zone', () => {
    const now = new Date('2026-11-19T16:30:00Z');
    expect(zonedNow(now, 'Asia/Tokyo')).toEqual({ date: '2026-11-20', minutes: 90 });
    expect(zonedNow(now, 'America/Los_Angeles')).toEqual({ date: '2026-11-19', minutes: 8 * 60 + 30 });
  });

  it('recognizes IANA time zones', () => {
    expect(isTimeZone('Asia/Tokyo')).toBe(true);
    expect(isTimeZone('Mars/Base')).toBe(false);
  });
});
