import { describe, expect, it } from 'vitest';
import type { Day } from '../content/schema.js';
import { trip } from '../test/booklets.js';
import { resolveNow, type NowState } from './now.js';

const kyoto = trip('kyoto', '2026-11-20', '2026-11-23');
const days: Day[] = [
  {
    number: 1,
    html: '',
    stops: [
      { time: '09:00', end: '11:00', place: 'arashiyama' },
      { time: '12:00', place: 'lunch' },
      { time: '15:00', place: 'gion' },
    ],
  },
  { number: 3, html: '', stops: [{ time: '08:30', place: 'nara' }] },
];

const inTokyo = (date: string, time: string): Date => new Date(`${date}T${time}:00+09:00`);
const at = (date: string, time: string): NowState => resolveNow(kyoto, days, inTokyo(date, time));
const place = (state: NowState, key: 'current' | 'next') =>
  state.kind === 'during' || (state.kind === 'before' && key === 'next')
    ? (state as { [k in typeof key]?: { stop: { place: string }; dayNumber: number } })[key]
    : undefined;

describe('resolveNow', () => {
  it('counts down before the trip and points at the first stop', () => {
    const state = at('2026-11-17', '20:00');
    expect(state).toMatchObject({ kind: 'before', daysUntilStart: 3 });
    expect(place(state, 'next')?.stop.place).toBe('arashiyama');
    expect(at('2026-11-19', '23:59')).toMatchObject({ kind: 'before', daysUntilStart: 1 });
  });

  it('shows the first stop as next before it starts', () => {
    const state = at('2026-11-20', '07:00');
    expect(state).toMatchObject({ kind: 'during', dayNumber: 1, current: undefined, marker: { afterIndex: -1 } });
    expect(place(state, 'next')?.stop.place).toBe('arashiyama');
  });

  it('is at a stop until its end', () => {
    const state = at('2026-11-20', '10:00');
    expect(place(state, 'current')?.stop.place).toBe('arashiyama');
    expect(place(state, 'next')?.stop.place).toBe('lunch');
    expect(state).toMatchObject({ marker: { afterIndex: 0, fraction: 1 / 3 } });
  });

  it('is between stops after an end time', () => {
    const state = at('2026-11-20', '11:30');
    expect(place(state, 'current')).toBeUndefined();
    expect(place(state, 'next')?.stop.place).toBe('lunch');
    expect(state).toMatchObject({ marker: { afterIndex: 0, fraction: 5 / 6 } });
  });

  it('stays at a stop without an end until the next one starts', () => {
    const state = at('2026-11-20', '14:59');
    expect(place(state, 'current')?.stop.place).toBe('lunch');
    expect(place(state, 'next')?.stop.place).toBe('gion');
  });

  it('points at the next day with stops after the last stop, skipping empty days', () => {
    const state = at('2026-11-20', '21:00');
    expect(place(state, 'current')?.stop.place).toBe('gion');
    expect(place(state, 'next')).toMatchObject({ dayNumber: 3, stop: { place: 'nara' } });
    expect(state).toMatchObject({ marker: { afterIndex: 2, fraction: 0 } });
  });

  it('handles a day without stops', () => {
    const state = at('2026-11-21', '12:00');
    expect(state).toMatchObject({ kind: 'during', dayNumber: 2, current: undefined, marker: { afterIndex: -1 } });
    expect(place(state, 'next')).toMatchObject({ dayNumber: 3 });
  });

  it('has nothing next on the last day after its last stop', () => {
    const state = at('2026-11-23', '10:00');
    expect(state).toMatchObject({ kind: 'during', dayNumber: 4, next: undefined });
  });

  it('ends after the last day', () => {
    expect(at('2026-11-24', '00:00')).toEqual({ kind: 'after' });
  });

  it('reads the clock in the trip time zone, not the device one', () => {
    const tenInTokyoButNineInTaipei = new Date('2026-11-20T01:00:00Z');
    expect(place(resolveNow(kyoto, days, tenInTokyoButNineInTaipei), 'current')?.stop.place).toBe('arashiyama');
  });
});
