import type { Router } from 'framework7/types';
import type { Booklet, Place, SiteDetails } from '@travinfo/core';
import { HomePage } from './pages/HomePage.js';
import { ItineraryPage } from './pages/ItineraryPage.js';
import { MemosPage } from './pages/MemosPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { PlacesPage } from './pages/PlacesPage.js';
import { PlanPlacePage, TripPlacePage } from './pages/PlacePage.js';
import { PlanPage } from './pages/PlanPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { TodosPage } from './pages/TodosPage.js';
import { TripHomePage } from './pages/TripHomePage.js';
import { sitePaths } from './paths.js';
import { visitedPlaces } from './visits.js';

export function createRoutes(base: string): Router.RouteParameters[] {
  return [
    { path: base, component: HomePage },
    { path: `${base}settings/`, component: SettingsPage },
    { path: `${base}travels/:slug/`, component: TripHomePage },
    { path: `${base}travels/:slug/itinerary/`, component: ItineraryPage },
    { path: `${base}travels/:slug/places/`, component: PlacesPage },
    { path: `${base}travels/:slug/places/:place/`, component: TripPlacePage },
    { path: `${base}travels/:slug/memos/`, component: MemosPage },
    { path: `${base}travels/:slug/todos/`, component: TodosPage },
    { path: `${base}travels/:slug/settings/`, component: SettingsPage },
    { path: `${base}booklets/:slug/`, component: PlanPage },
    { path: `${base}booklets/:slug/places/:place/`, component: PlanPlacePage },
    { path: '(.*)', component: NotFoundPage },
  ];
}

export function prerenderPaths(base: string, booklets: readonly Booklet[], details: SiteDetails, places: readonly Place[]): string[] {
  const paths = sitePaths(base);
  const known = new Set(places.map((place) => place.id));
  const isKnown = (id: string) => known.has(id);
  return [
    paths.home,
    paths.settings,
    ...booklets.flatMap((booklet) => {
      const { slug } = booklet;
      if (booklet.type === 'plan') {
        const visited = visitedPlaces(details.plans[slug]?.days ?? [], isKnown);
        return [paths.plan(slug), ...visited.map((place) => paths.planPlace(slug, place.id))];
      }
      const visited = visitedPlaces(details.trips[slug]?.days ?? [], isKnown);
      return [
        paths.trip(slug),
        paths.tripItinerary(slug),
        paths.tripPlaces(slug),
        ...visited.map((place) => paths.tripPlace(slug, place.id)),
        paths.tripMemos(slug),
        paths.tripTodos(slug),
        paths.tripSettings(slug),
      ];
    }),
  ];
}
