import type { Router } from 'framework7/types';
import type { Booklet } from '@travel/core';
import { HomePage } from './pages/HomePage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { PlanPage } from './pages/PlanPage.js';
import { TravelPage } from './pages/TravelPage.js';
import { sitePaths } from './paths.js';

export function createRoutes(base: string): Router.RouteParameters[] {
  return [
    { path: base, component: HomePage },
    { path: `${base}travels/:slug/`, component: TravelPage },
    { path: `${base}booklets/:slug/`, component: PlanPage },
    { path: '(.*)', component: NotFoundPage },
  ];
}

export function prerenderPaths(base: string, booklets: readonly Booklet[]): string[] {
  const paths = sitePaths(base);
  return [
    paths.home,
    ...booklets.map((booklet) => (booklet.type === 'trip' ? paths.trip(booklet.slug) : paths.plan(booklet.slug))),
  ];
}
