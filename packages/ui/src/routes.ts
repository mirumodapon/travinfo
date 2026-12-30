import type { Router } from 'framework7/types';
import type { Booklet } from '@travel/core';
import { HomePage } from './pages/HomePage.js';
import { MemosPage } from './pages/MemosPage.js';
import { TodosPage } from './pages/TodosPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { PlanPage } from './pages/PlanPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { TravelPage } from './pages/TravelPage.js';
import { sitePaths } from './paths.js';

export function createRoutes(base: string): Router.RouteParameters[] {
  return [
    { path: base, component: HomePage },
    { path: `${base}settings/`, component: SettingsPage },
    { path: `${base}travels/:slug/`, component: TravelPage },
    { path: `${base}travels/:slug/memos/`, component: MemosPage },
    { path: `${base}travels/:slug/todos/`, component: TodosPage },
    { path: `${base}travels/:slug/settings/`, component: SettingsPage },
    { path: `${base}booklets/:slug/`, component: PlanPage },
    { path: '(.*)', component: NotFoundPage },
  ];
}

export function prerenderPaths(base: string, booklets: readonly Booklet[]): string[] {
  const paths = sitePaths(base);
  return [
    paths.home,
    paths.settings,
    ...booklets.flatMap((booklet) =>
      booklet.type === 'trip'
        ? [paths.trip(booklet.slug), paths.tripMemos(booklet.slug), paths.tripTodos(booklet.slug), paths.tripSettings(booklet.slug)]
        : [paths.plan(booklet.slug)],
    ),
  ];
}
