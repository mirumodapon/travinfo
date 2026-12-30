import { beforeEach, describe, expect, it } from 'vitest';
import { readTripState, restoredDay, updateTripState } from './trip-state.js';

class MemoryStorage {
  private readonly items = new Map<string, string>();
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.items.set(key, value);
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
}

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', { value: new MemoryStorage(), configurable: true });
});

describe('trip state', () => {
  it('starts empty', () => {
    expect(readTripState('kyoto')).toEqual({});
  });

  it('merges updates and keeps scroll positions of other tabs', () => {
    updateTripState('kyoto', { page: 'memos', scroll: { memos: 120 } });
    updateTripState('kyoto', { day: 3, dayDate: '2026-11-22', scroll: { itinerary: 40 } });
    expect(readTripState('kyoto')).toEqual({
      page: 'memos',
      day: 3,
      dayDate: '2026-11-22',
      scroll: { memos: 120, itinerary: 40 },
    });
  });

  it('keeps trips apart', () => {
    updateTripState('kyoto', { page: 'todos' });
    expect(readTripState('seoul').page).toBeUndefined();
  });

  it('ignores malformed values', () => {
    localStorage.setItem('travel:kyoto:state', JSON.stringify({ page: 'map', day: 'two', scroll: { memos: -5, todos: 30 } }));
    expect(readTripState('kyoto')).toEqual({ scroll: { todos: 30 } });
    localStorage.setItem('travel:kyoto:state', '{not json');
    expect(readTripState('kyoto')).toEqual({});
  });
});

describe('restoredDay', () => {
  it('restores the day chosen earlier the same day', () => {
    expect(restoredDay({ day: 3, dayDate: '2026-11-22' }, '2026-11-22', 5)).toBe(3);
  });

  it('drops the choice on a later day', () => {
    expect(restoredDay({ day: 3, dayDate: '2026-11-22' }, '2026-11-23', 5)).toBeUndefined();
  });

  it('drops a day outside the trip', () => {
    expect(restoredDay({ day: 7, dayDate: '2026-11-22' }, '2026-11-22', 5)).toBeUndefined();
  });
});
