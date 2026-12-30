import type { Trip } from '../booklet/schema.js';
import { diffDays, zonedNow } from '../shared/dates.js';

export type TripStatus =
  | { readonly kind: 'upcoming'; readonly daysUntilStart: number }
  | { readonly kind: 'ongoing'; readonly dayNumber: number }
  | { readonly kind: 'past' };

export function tripStatus(trip: Trip, now: Date): TripStatus {
  const today = zonedNow(now, trip.timezone).date;
  if (today < trip.startDate) return { kind: 'upcoming', daysUntilStart: diffDays(trip.startDate, today) };
  if (today > trip.endDate) return { kind: 'past' };
  return { kind: 'ongoing', dayNumber: diffDays(today, trip.startDate) + 1 };
}
