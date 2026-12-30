import type { Booklet, PlaceIndex, Stop, TripStatus } from '@travinfo/core';

export function formatDateRange(startDate: string, endDate: string, currentYear: number): string {
  const [startYear, startMonth, startDay] = startDate.split('-').map(Number) as [number, number, number];
  const [endYear, endMonth, endDay] = endDate.split('-').map(Number) as [number, number, number];
  const sameYear = startYear === endYear;
  const start = sameYear && startYear === currentYear ? `${startMonth}/${startDay}` : `${startYear}/${startMonth}/${startDay}`;
  if (startDate === endDate) return start;
  const end = sameYear ? `${endMonth}/${endDay}` : `${endYear}/${endMonth}/${endDay}`;
  return `${start} – ${end}`;
}

export function describeStatus(status: TripStatus): string {
  switch (status.kind) {
    case 'upcoming':
      return status.daysUntilStart === 1 ? '明天出發' : `${status.daysUntilStart} 天後出發`;
    case 'ongoing':
      return '旅程中';
    case 'past':
      return '';
  }
}

export function destinationNames(booklet: Booklet, places: PlaceIndex): string {
  return booklet.destinations.map((id) => places.get(id)?.name ?? id).join('、');
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];

export function formatDayDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number) as [number, number, number];
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
  return `${month}/${day}（${weekday}）`;
}

export function formatShortDate(date: string): string {
  const [, month, day] = date.split('-').map(Number) as [number, number, number];
  return `${month}/${day}`;
}

export function stopWhen(stop: { readonly dayNumber: number; readonly stop: { readonly time: string } }, today: number): string {
  if (stop.dayNumber === today) return stop.stop.time;
  if (stop.dayNumber === today + 1) return `明天 ${stop.stop.time}`;
  return `第 ${stop.dayNumber} 天 ${stop.stop.time}`;
}

export function stopName(stop: Stop, places: PlaceIndex): string {
  if (stop.title) return stop.title;
  if (stop.place) return places.get(stop.place)?.name ?? stop.place;
  return '';
}
