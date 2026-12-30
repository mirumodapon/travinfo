import type { Booklet, Plan, Trip } from '../booklet/schema.js';
import { tripStatus } from './status.js';

const collator = new Intl.Collator('zh-Hant');

export function sortBooklets(booklets: readonly Booklet[], now: Date): Booklet[] {
  const trips = booklets.filter((booklet): booklet is Trip => booklet.type === 'trip');
  const plans = booklets.filter((booklet): booklet is Plan => booklet.type === 'plan');

  const notOver = trips.filter((trip) => tripStatus(trip, now).kind !== 'past');
  const over = trips.filter((trip) => tripStatus(trip, now).kind === 'past');

  return [
    ...notOver.sort((a, b) => compareText(a.startDate, b.startDate) || collator.compare(a.title, b.title)),
    ...over.sort((a, b) => compareText(b.startDate, a.startDate) || collator.compare(a.title, b.title)),
    ...plans.sort((a, b) => collator.compare(a.title, b.title) || compareText(a.slug, b.slug)),
  ];
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
