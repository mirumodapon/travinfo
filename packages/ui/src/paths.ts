export interface SitePaths {
  readonly home: string;
  readonly settings: string;
  trip(slug: string): string;
  tripItinerary(slug: string): string;
  tripPlaces(slug: string): string;
  tripPlace(slug: string, place: string): string;
  tripMemos(slug: string): string;
  tripMemo(slug: string, memo: string): string;
  tripUserMemo(slug: string, id?: string): string;
  tripTodos(slug: string): string;
  tripSettings(slug: string): string;
  tripManifest(slug: string): string;
  tripAppleIcon(slug: string): string;
  tripServiceWorker(slug: string): string;
  plan(slug: string): string;
  planPlace(slug: string, place: string): string;
}

export function sitePaths(base: string): SitePaths {
  return {
    home: base,
    settings: `${base}settings/`,
    trip: (slug) => `${base}travels/${slug}/`,
    tripItinerary: (slug) => `${base}travels/${slug}/itinerary/`,
    tripPlaces: (slug) => `${base}travels/${slug}/places/`,
    tripPlace: (slug, place) => `${base}travels/${slug}/places/${encodeURIComponent(place)}/`,
    tripMemos: (slug) => `${base}travels/${slug}/memos/`,
    tripMemo: (slug, memo) => `${base}travels/${slug}/memos/${encodeURIComponent(memo)}/`,
    tripUserMemo: (slug, id) => `${base}travels/${slug}/my-memo/${id === undefined ? '' : `?id=${encodeURIComponent(id)}`}`,
    tripTodos: (slug) => `${base}travels/${slug}/todos/`,
    tripSettings: (slug) => `${base}travels/${slug}/settings/`,
    tripManifest: (slug) => `${base}travels/${slug}/manifest.webmanifest`,
    tripAppleIcon: (slug) => `${base}travels/${slug}/icons/icon-180.png`,
    tripServiceWorker: (slug) => `${base}travels/${slug}/sw.js`,
    plan: (slug) => `${base}booklets/${slug}/`,
    planPlace: (slug, place) => `${base}booklets/${slug}/places/${encodeURIComponent(place)}/`,
  };
}
