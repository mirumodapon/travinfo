import type { Router } from 'framework7/types';
import { HomePage } from './pages/HomePage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

export function createRoutes(base: string): Router.RouteParameters[] {
  return [
    { path: base, component: HomePage },
    { path: '(.*)', component: NotFoundPage },
  ];
}

export function prerenderPaths(base: string): string[] {
  return [base];
}
