import type { Day } from '@travinfo/core';

export interface PlaceVisit {
  readonly day: number;
  readonly time: string;
  readonly title?: string | undefined;
}

export interface VisitedPlace {
  readonly id: string;
  readonly visits: readonly PlaceVisit[];
}

export function visitedPlaces(days: readonly Day[], isKnown: (id: string) => boolean = () => true): VisitedPlace[] {
  const byId = new Map<string, PlaceVisit[]>();
  for (const day of days) {
    for (const stop of day.stops) {
      const ids = new Set([stop.place, ...(stop.info ?? []).map((info) => info.place)]);
      for (const id of ids) {
        if (id === undefined || !isKnown(id)) continue;
        const visits = byId.get(id) ?? [];
        visits.push({ day: day.number, time: stop.time, title: stop.title });
        byId.set(id, visits);
      }
    }
  }
  return [...byId].map(([id, visits]) => ({ id, visits }));
}

export function stopCount(days: readonly Day[]): number {
  return days.reduce((total, day) => total + day.stops.length, 0);
}
