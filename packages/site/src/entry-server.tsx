import { renderToString } from 'react-dom/server';
import site from 'virtual:travel-site';
import { TravelApp } from '@travel/ui';

export { site };

export function render(url: URL): string {
  return renderToString(<TravelApp site={site} serverUrl={url} />);
}
