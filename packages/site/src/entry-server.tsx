import { renderToString } from 'react-dom/server';
import site from 'virtual:travel-site';
import { pageHead as headFor, prerenderPaths, themeBootScript, TravelApp, type PageHead } from '@travel/ui';

export { themeBootScript };

export function render(url: URL): string {
  return renderToString(<TravelApp site={site} serverUrl={url} />);
}

export function head(path: string): PageHead {
  return headFor(site, path);
}

export function paths(): string[] {
  return prerenderPaths(site.config.base, site.booklets, site.details, site.places);
}
