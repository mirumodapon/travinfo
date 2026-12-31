import { describe, expect, it } from 'vitest';
import { describeStatus, formatDateRange, formatDayDate, formatVersion, stopWhen } from './format.js';
import { en } from './i18n/en.js';
import { zhHant as t } from './i18n/zh-hant.js';

describe('formatDateRange', () => {
  it('omits the year within the current year', () => {
    expect(formatDateRange('2026-11-20', '2026-11-24', 2026)).toBe('11/20 – 11/24');
  });

  it('shows the year for other years and across years', () => {
    expect(formatDateRange('2025-03-01', '2025-03-05', 2026)).toBe('2025/3/1 – 3/5');
    expect(formatDateRange('2026-12-30', '2027-01-02', 2026)).toBe('2026/12/30 – 2027/1/2');
  });

  it('shows a single date for a day trip', () => {
    expect(formatDateRange('2026-05-01', '2026-05-01', 2026)).toBe('5/1');
  });
});

describe('describeStatus', () => {
  it('says tomorrow for one day and counts otherwise', () => {
    expect(describeStatus({ kind: 'upcoming', daysUntilStart: 1 }, t)).toBe('明天出發');
    expect(describeStatus({ kind: 'upcoming', daysUntilStart: 12 }, t)).toBe('12 天後出發');
    expect(describeStatus({ kind: 'ongoing', dayNumber: 2 }, t)).toBe('旅程中');
    expect(describeStatus({ kind: 'past' }, t)).toBe('');
  });
});

describe('formatDayDate', () => {
  it('adds the weekday', () => {
    expect(formatDayDate('2026-11-20', t)).toBe('11/20（五）');
    expect(formatDayDate('2027-01-03', t)).toBe('1/3（日）');
    expect(formatDayDate('2027-01-03', en)).toBe('Sun 1/3');
  });
});

describe('stopWhen', () => {
  const at = (dayNumber: number) => ({ dayNumber, stop: { time: '10:00' } });

  it('names the time today, tomorrow or the day number', () => {
    expect(stopWhen(at(2), 2, t)).toBe('10:00');
    expect(stopWhen(at(3), 2, t)).toBe('明天 10:00');
    expect(stopWhen(at(5), 2, t)).toBe('第 5 天 10:00');
    expect(stopWhen(at(3), 2, en)).toBe('Tomorrow 10:00');
  });
});

describe('formatVersion', () => {
  it('adds the commit when the build knows it', () => {
    expect(formatVersion('1.0.0', 'abc1234')).toBe('v1.0.0 (abc1234)');
    expect(formatVersion('1.0.0', undefined)).toBe('v1.0.0');
  });
});
