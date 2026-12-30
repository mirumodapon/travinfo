import type { Trip } from '../booklet/schema.js';
import type { Day, Stop } from '../content/schema.js';
import { tripStatus } from '../list/status.js';
import { zonedNow } from '../shared/dates.js';
import { toMinutes } from '../shared/time.js';

export interface StopRef {
  readonly dayNumber: number;
  readonly index: number;
  readonly stop: Stop;
}

export interface NowMarker {
  readonly afterIndex: number;
  readonly fraction: number;
}

export type NowState =
  | { readonly kind: 'before'; readonly daysUntilStart: number; readonly next?: StopRef | undefined }
  | {
      readonly kind: 'during';
      readonly dayNumber: number;
      readonly current?: StopRef | undefined;
      readonly next?: StopRef | undefined;
      readonly marker: NowMarker;
    }
  | { readonly kind: 'after' };

export function resolveNow(trip: Trip, days: readonly Day[], now: Date): NowState {
  const status = tripStatus(trip, now);
  if (status.kind === 'upcoming') {
    return { kind: 'before', daysUntilStart: status.daysUntilStart, next: firstStopFrom(days, 1) };
  }
  if (status.kind === 'past') return { kind: 'after' };

  const { dayNumber } = status;
  const minutes = zonedNow(now, trip.timezone).minutes;
  const stops = days.find((day) => day.number === dayNumber)?.stops ?? [];
  const ref = (index: number): StopRef => ({ dayNumber, index, stop: stops[index] as Stop });

  const index = findLastIndex(stops, (stop) => toMinutes(stop.time) <= minutes);
  const following = stops[index + 1];

  let current: StopRef | undefined;
  const at = stops[index];
  if (at) {
    const until = at.end ? toMinutes(at.end) : following ? toMinutes(following.time) : Number.POSITIVE_INFINITY;
    if (minutes < until) current = ref(index);
  }

  const next = following ? ref(index + 1) : firstStopFrom(days, dayNumber + 1);

  let fraction = 0;
  if (at && following) {
    const start = toMinutes(at.time);
    fraction = Math.min(1, Math.max(0, (minutes - start) / (toMinutes(following.time) - start)));
  }

  return { kind: 'during', dayNumber, current, next, marker: { afterIndex: index, fraction } };
}

function firstStopFrom(days: readonly Day[], fromDay: number): StopRef | undefined {
  const day = days.find((candidate) => candidate.number >= fromDay && candidate.stops.length > 0);
  const stop = day?.stops[0];
  return day && stop ? { dayNumber: day.number, index: 0, stop } : undefined;
}

function findLastIndex<T>(items: readonly T[], predicate: (item: T) => boolean): number {
  for (let index = items.length - 1; index >= 0; index -= 1) {
    if (predicate(items[index] as T)) return index;
  }
  return -1;
}
