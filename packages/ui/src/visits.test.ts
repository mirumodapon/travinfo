import { describe, expect, it } from 'vitest';
import type { Day } from '@travinfo/core';
import { stopCount, visitedPlaces } from './visits.js';

const days: Day[] = [
  { number: 1, html: '', stops: [{ time: '09:00', place: 'gion' }, { time: '12:00', title: '午餐' }] },
  { number: 2, html: '', stops: [{ time: '10:00', place: 'arashiyama' }, { time: '18:00', place: 'gion', title: '祇園夜景' }] },
];

describe('visitedPlaces', () => {
  it('lists places in order of first visit with every visit', () => {
    expect(visitedPlaces(days)).toEqual([
      { id: 'gion', visits: [{ day: 1, time: '09:00', title: undefined }, { day: 2, time: '18:00', title: '祇園夜景' }] },
      { id: 'arashiyama', visits: [{ day: 2, time: '10:00', title: undefined }] },
    ]);
  });

  it('leaves out places that are not defined', () => {
    expect(visitedPlaces(days, (id) => id !== 'gion').map((place) => place.id)).toEqual(['arashiyama']);
  });

  it('counts places named in info as visited by that stop', () => {
    const withInfo: Day[] = [{ number: 1, html: '', stops: [{ time: '09:00', place: 'gion', info: [{ place: 'yasaka' }, { place: 'gion' }, { memo: 'tickets' }] }] }];
    expect(visitedPlaces(withInfo).map((place) => place.id)).toEqual(['gion', 'yasaka']);
  });

  it('counts every stop, with or without a place', () => {
    expect(stopCount(days)).toBe(4);
  });
});
