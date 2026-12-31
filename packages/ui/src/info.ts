import type { Place, PlaceLink } from '@travinfo/core';

export type InfoKind = 'place' | 'link' | 'memo';

export interface InfoEntry {
  readonly kind: InfoKind;
  readonly label: string;
  readonly href: string;
}

export function linkLabel(link: PlaceLink): string {
  if (link.label) return link.label;
  const { hostname, pathname } = new URL(link.url);
  const host = hostname.replace(/^www\./, '');
  const isGoogleMaps = host === 'maps.app.goo.gl' || host.startsWith('maps.google.') || (/^(goo\.gl|google\.[a-z.]+)$/.test(host) && pathname.startsWith('/maps'));
  if (isGoogleMaps) return 'Google 地圖';
  if (host.endsWith('wikipedia.org')) return '維基百科';
  return host;
}

export function placeEntries(place: Place, placeHref: ((id: string) => string) | undefined, prefix?: string): InfoEntry[] {
  const entries: InfoEntry[] = [
    ...(place.html !== '' && placeHref ? [{ kind: 'place' as const, label: '景點介紹', href: placeHref(place.id) }] : []),
    ...place.links.map((link) => ({ kind: 'link' as const, label: linkLabel(link), href: link.url })),
  ];
  if (prefix === undefined) return entries;
  const [only] = entries;
  if (only && entries.length === 1) return [{ ...only, label: prefix }];
  return entries.map((entry) => ({ ...entry, label: `${prefix}・${entry.label}` }));
}
