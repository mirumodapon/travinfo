export type TripPage = 'home' | 'itinerary' | 'places' | 'memos' | 'todos';

export interface TripState {
  readonly page?: TripPage;
  readonly day?: number;
  readonly dayDate?: string;
  readonly memo?: string | null;
  readonly scroll?: Partial<Record<TripPage, number>>;
}

const PAGES: readonly string[] = ['home', 'itinerary', 'places', 'memos', 'todos'];

const storageKey = (slug: string) => `travel:${slug}:state`;

export function readTripState(slug: string): TripState {
  try {
    const raw = localStorage.getItem(storageKey(slug));
    const parsed: unknown = raw ? JSON.parse(raw) : undefined;
    return parsed && typeof parsed === 'object' ? sanitize(parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function updateTripState(slug: string, patch: TripState): void {
  const current = readTripState(slug);
  const next: TripState = {
    ...current,
    ...patch,
    scroll: { ...current.scroll, ...patch.scroll },
  };
  try {
    localStorage.setItem(storageKey(slug), JSON.stringify(next));
  } catch {
    // Storage can be full or disabled; the trip still works without restoring.
  }
}

export function restoredDay(state: TripState, today: string, total: number): number | undefined {
  if (state.dayDate !== today || state.day === undefined) return undefined;
  return state.day >= 1 && state.day <= total ? state.day : undefined;
}

function sanitize(raw: Record<string, unknown>): TripState {
  const scroll: Partial<Record<TripPage, number>> = {};
  if (raw['scroll'] && typeof raw['scroll'] === 'object') {
    for (const [tab, value] of Object.entries(raw['scroll'] as Record<string, unknown>)) {
      if (PAGES.includes(tab) && typeof value === 'number' && value >= 0) scroll[tab as TripPage] = value;
    }
  }
  return {
    ...(typeof raw['page'] === 'string' && PAGES.includes(raw['page']) ? { page: raw['page'] as TripPage } : {}),
    ...(Number.isInteger(raw['day']) ? { day: raw['day'] as number } : {}),
    ...(typeof raw['dayDate'] === 'string' ? { dayDate: raw['dayDate'] } : {}),
    ...(typeof raw['memo'] === 'string' || raw['memo'] === null ? { memo: raw['memo'] as string | null } : {}),
    scroll,
  };
}
