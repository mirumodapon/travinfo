import type { Booklet, PlaceIndex, Stop, TripStatus } from '@travinfo/core';
import type { Messages } from './i18n/zh-hant.js';

export function formatDateRange(startDate: string, endDate: string, currentYear: number): string {
  const [startYear, startMonth, startDay] = startDate.split('-').map(Number) as [number, number, number];
  const [endYear, endMonth, endDay] = endDate.split('-').map(Number) as [number, number, number];
  const sameYear = startYear === endYear;
  const start = sameYear && startYear === currentYear ? `${startMonth}/${startDay}` : `${startYear}/${startMonth}/${startDay}`;
  if (startDate === endDate) return start;
  const end = sameYear ? `${endMonth}/${endDay}` : `${endYear}/${endMonth}/${endDay}`;
  return `${start} – ${end}`;
}

export function describeStatus(status: TripStatus, t: Messages): string {
  switch (status.kind) {
    case 'upcoming':
      return status.daysUntilStart === 1 ? t.status.departsTomorrow : t.status.departsIn(status.daysUntilStart);
    case 'ongoing':
      return t.status.ongoing;
    case 'past':
      return '';
  }
}

export function destinationNames(booklet: Booklet, places: PlaceIndex, t: Messages): string {
  return t.common.list(booklet.destinations.map((id) => places.get(id)?.name ?? id));
}

export function formatVersion(version: string, commit: string | undefined): string {
  return commit ? `v${version} (${commit})` : `v${version}`;
}

export function formatDayDate(date: string, t: Messages): string {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  const weekday = t.date.weekdays[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] ?? '';
  return t.date.day(month, day, weekday);
}

export function formatShortDate(date: string): string {
  const [, month, day] = date.split('-').map(Number) as [number, number, number];
  return `${month}/${day}`;
}

export function stopWhen(stop: { readonly dayNumber: number; readonly stop: { readonly time: string } }, today: number, t: Messages): string {
  if (stop.dayNumber === today) return stop.stop.time;
  if (stop.dayNumber === today + 1) return t.date.tomorrowAt(stop.stop.time);
  return t.date.dayAt(stop.dayNumber, stop.stop.time);
}

export function stopName(stop: Stop, places: PlaceIndex): string {
  if (stop.title) return stop.title;
  if (stop.place) return places.get(stop.place)?.name ?? stop.place;
  return '';
}
