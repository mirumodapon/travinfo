import { renderToString } from 'react-dom/server';
import site from 'virtual:travel-site';
import { prerenderPaths, themeBootScript, TravelApp } from '@travel/ui';

export { themeBootScript };

export function render(url: URL): string {
  return renderToString(<TravelApp site={site} serverUrl={url} />);
}

export function paths(): string[] {
  return prerenderPaths(site.config.base, site.booklets);
}
