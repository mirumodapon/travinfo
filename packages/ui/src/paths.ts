export interface SitePaths {
  readonly home: string;
  readonly settings: string;
  trip(slug: string): string;
  tripMemos(slug: string): string;
  tripTodos(slug: string): string;
  tripSettings(slug: string): string;
  tripManifest(slug: string): string;
  tripAppleIcon(slug: string): string;
  tripServiceWorker(slug: string): string;
  plan(slug: string): string;
}

export function sitePaths(base: string): SitePaths {
  return {
    home: base,
    settings: `${base}settings/`,
    trip: (slug) => `${base}travels/${slug}/`,
    tripMemos: (slug) => `${base}travels/${slug}/memos/`,
    tripTodos: (slug) => `${base}travels/${slug}/todos/`,
    tripSettings: (slug) => `${base}travels/${slug}/settings/`,
    tripManifest: (slug) => `${base}travels/${slug}/manifest.webmanifest`,
    tripAppleIcon: (slug) => `${base}travels/${slug}/icons/icon-180.png`,
    tripServiceWorker: (slug) => `${base}travels/${slug}/sw.js`,
    plan: (slug) => `${base}booklets/${slug}/`,
  };
}
