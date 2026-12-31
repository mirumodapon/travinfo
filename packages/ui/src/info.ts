import type { Memo, Place, PlaceIndex, PlaceLink, Stop } from '@travinfo/core';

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

export interface InfoTargets {
  readonly places: PlaceIndex;
  readonly placeHref?: ((id: string) => string) | undefined;
  readonly memos?: readonly Memo[] | undefined;
  readonly memoHref?: ((slug: string) => string) | undefined;
}

export function stopInfo(stop: Stop, targets: InfoTargets): InfoEntry[] {
  const { places, placeHref, memos = [], memoHref } = targets;
  const own = stop.place === undefined ? undefined : places.get(stop.place);
  const entries = own ? placeEntries(own, placeHref) : [];
  for (const info of stop.info ?? []) {
    if (info.place !== undefined) {
      const place = places.get(info.place);
      if (place) entries.push(...placeEntries(place, placeHref, info.label ?? place.name));
    } else if (info.memo !== undefined) {
      const memo = memos.find((candidate) => candidate.slug === info.memo);
      if (memo && memoHref) entries.push({ kind: 'memo', label: info.label ?? memo.title, href: memoHref(memo.slug) });
    } else if (info.url !== undefined) {
      entries.push({ kind: 'link', label: linkLabel({ url: info.url, ...(info.label ? { label: info.label } : {}) }), href: info.url });
    }
  }
  return entries;
}
