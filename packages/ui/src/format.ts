import type { Booklet, PlaceIndex, TripStatus } from '@travel/core';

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
