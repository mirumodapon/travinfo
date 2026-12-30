export interface SitePaths {
  readonly home: string;
  readonly settings: string;
  trip(slug: string): string;
  tripMemos(slug: string): string;
  tripTodos(slug: string): string;
  tripSettings(slug: string): string;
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
    plan: (slug) => `${base}booklets/${slug}/`,
  };
}
