import type { Plan, Trip } from '../booklet/schema.js';

export const trip = (slug: string, startDate: string, endDate: string, extra: Partial<Trip> = {}): Trip => ({
  type: 'trip',
  slug,
  title: slug,
  startDate,
  endDate,
  timezone: 'Asia/Tokyo',
  destinations: [],
  tags: [],
  ...extra,
});

export const plan = (slug: string, title: string, extra: Partial<Plan> = {}): Plan => ({
  type: 'plan',
  slug,
  title,
  days: 3,
  destinations: [],
  tags: [],
  ...extra,
});
