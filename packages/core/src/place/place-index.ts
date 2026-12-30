import type { Place } from './schema.js';

export interface PlaceIndex {
  readonly all: readonly Place[];
  get(id: string): Place | undefined;
  ancestors(id: string): Place[];
}

export function createPlaceIndex(places: readonly Place[]): PlaceIndex {
  const byId = new Map(places.map((place) => [place.id, place]));

  return {
    all: places,
    get: (id) => byId.get(id),
    ancestors(id) {
      const chain: Place[] = [];
      const seen = new Set([id]);
      let parentId = byId.get(id)?.parent;
      while (parentId !== undefined && !seen.has(parentId)) {
        const parent = byId.get(parentId);
        if (!parent) break;
        chain.push(parent);
        seen.add(parentId);
        parentId = parent.parent;
      }
      return chain;
    },
  };
}
