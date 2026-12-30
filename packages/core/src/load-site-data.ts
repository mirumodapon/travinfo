import { loadBooklets } from './booklet/load.js';
import type { Booklet } from './booklet/schema.js';
import { loadPlaces } from './place/load.js';
import { createPlaceIndex } from './place/place-index.js';
import type { Place } from './place/schema.js';
import { DataError } from './shared/data-error.js';

export interface SiteData {
  readonly places: Place[];
  readonly booklets: Booklet[];
}

export async function loadSiteData(rootDir: string): Promise<SiteData> {
  const loadedPlaces = await loadPlaces(rootDir);
  const loadedBooklets = await loadBooklets(rootDir, createPlaceIndex(loadedPlaces.places));
  const problems = [...loadedPlaces.problems, ...loadedBooklets.problems];
  if (problems.length > 0) throw new DataError(problems);
  return { places: loadedPlaces.places, booklets: loadedBooklets.booklets };
}
