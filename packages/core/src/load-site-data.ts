import { loadBooklets } from './booklet/load.js';
import type { Booklet } from './booklet/schema.js';
import { loadPlanDetail, loadTripDetail } from './content/load.js';
import type { PlanDetail, TripDetail } from './content/schema.js';
import { loadPlaces } from './place/load.js';
import { createPlaceIndex } from './place/place-index.js';
import type { Place } from './place/schema.js';
import { DataError, type DataProblem } from './shared/data-error.js';

export interface SiteDetails {
  readonly trips: Readonly<Record<string, TripDetail>>;
  readonly plans: Readonly<Record<string, PlanDetail>>;
}

export interface SiteData {
  readonly places: Place[];
  readonly booklets: Booklet[];
  readonly details: SiteDetails;
}

export async function loadSiteData(rootDir: string, base = '/'): Promise<SiteData> {
  const loadedPlaces = await loadPlaces(rootDir, base);
  const placeIndex = createPlaceIndex(loadedPlaces.places);
  const loadedBooklets = await loadBooklets(rootDir, placeIndex);
  const problems: DataProblem[] = [...loadedPlaces.problems, ...loadedBooklets.problems];

  const trips: Record<string, TripDetail> = {};
  const plans: Record<string, PlanDetail> = {};
  for (const booklet of loadedBooklets.booklets) {
    if (booklet.type === 'trip') {
      const { detail, problems: detailProblems } = await loadTripDetail(rootDir, booklet, placeIndex, base);
      trips[booklet.slug] = detail;
      problems.push(...detailProblems);
    } else {
      const { detail, problems: detailProblems } = await loadPlanDetail(rootDir, booklet, placeIndex, base);
      plans[booklet.slug] = detail;
      problems.push(...detailProblems);
    }
  }

  if (problems.length > 0) throw new DataError(problems);
  return { places: loadedPlaces.places, booklets: loadedBooklets.booklets, details: { trips, plans } };
}
