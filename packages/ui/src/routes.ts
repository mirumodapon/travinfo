import type { Router } from 'framework7/types';
import type { Booklet, SiteDetails } from '@travel/core';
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

export function prerenderPaths(base: string, booklets: readonly Booklet[], details: SiteDetails): string[] {
  const paths = sitePaths(base);
  return [
    paths.home,
    paths.settings,
    ...booklets.flatMap((booklet) => {
      const { slug } = booklet;
      if (booklet.type === 'plan') {
        const places = visitedPlaces(details.plans[slug]?.days ?? []);
        return [paths.plan(slug), ...places.map((place) => paths.planPlace(slug, place.id))];
      }
      const places = visitedPlaces(details.trips[slug]?.days ?? []);
      return [
        paths.trip(slug),
        paths.tripItinerary(slug),
        paths.tripPlaces(slug),
        ...places.map((place) => paths.tripPlace(slug, place.id)),
        paths.tripMemos(slug),
        paths.tripTodos(slug),
        paths.tripSettings(slug),
      ];
    }),
  ];
}
