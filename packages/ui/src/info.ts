import { parseMemoRef, type Memo, type Place, type PlaceIndex, type PlaceLink, type Stop } from '@travinfo/core';
import type { Messages } from './i18n/zh-hant.js';

export type InfoKind = 'place' | 'link' | 'memo';

export interface InfoEntry {
  readonly kind: InfoKind;
  readonly label: string;
  readonly href: string;
  readonly labelled?: true;
}

export function opensList(entries: readonly InfoEntry[]): boolean {
  return entries.length > 1 || entries.some((entry) => entry.labelled);
}

export function linkLabel(link: PlaceLink, t: Messages): string {
  if (link.label) return link.label;
  const { hostname, pathname } = new URL(link.url);
  const host = hostname.replace(/^www\./, '');
  const isGoogleMaps = host === 'maps.app.goo.gl' || host.startsWith('maps.google.') || (/^(goo\.gl|google\.[a-z.]+)$/.test(host) && pathname.startsWith('/maps'));
  if (isGoogleMaps) return t.info.googleMaps;
  if (host.endsWith('wikipedia.org')) return t.info.wikipedia;
  return host;
}

export function placeEntries(place: Place, placeHref: ((id: string) => string) | undefined, t: Messages, prefix?: string): InfoEntry[] {
  const entries: InfoEntry[] = [
    ...(place.html !== '' && placeHref ? [{ kind: 'place' as const, label: t.info.placeIntro, href: placeHref(place.id) }] : []),
    ...place.links.map((link) => ({ kind: 'link' as const, label: linkLabel(link, t), href: link.url })),
  ];
  if (prefix === undefined) return entries;
  const [only] = entries;
  if (only && entries.length === 1) return [{ ...only, label: prefix }];
  return entries.map((entry) => ({ ...entry, label: `${prefix}・${entry.label}` }));
}

export interface InfoTargets {
  readonly t: Messages;
  readonly places: PlaceIndex;
  readonly placeHref?: ((id: string) => string) | undefined;
  readonly memos?: readonly Memo[] | undefined;
  readonly memoHref?: ((slug: string) => string) | undefined;
}

export function stopInfo(stop: Stop, targets: InfoTargets): InfoEntry[] {
  const { t, places, placeHref, memos = [], memoHref } = targets;
  const own = stop.place === undefined ? undefined : places.get(stop.place);
  const entries = own ? placeEntries(own, placeHref, t) : [];
  for (const info of stop.info ?? []) {
    const labelled = info.label === undefined ? {} : { labelled: true as const };
    if (info.place !== undefined) {
      const place = places.get(info.place);
      if (place) entries.push(...placeEntries(place, placeHref, t, info.label ?? place.name).map((entry) => ({ ...entry, ...labelled })));
    } else if (info.memo !== undefined) {
      const { slug, anchor } = parseMemoRef(info.memo);
      const memo = memos.find((candidate) => candidate.slug === slug);
      if (!memo || !memoHref) continue;
      const heading = info.memo.slice(info.memo.indexOf('#') + 1).trim();
      entries.push({
        kind: 'memo',
        label: info.label ?? (anchor ? `${memo.title}・${heading}` : memo.title),
        href: `${memoHref(memo.slug)}${anchor ? `#${encodeURIComponent(anchor)}` : ''}`,
        ...labelled,
      });
    } else if (info.url !== undefined) {
      entries.push({ kind: 'link', label: linkLabel({ url: info.url, ...(info.label ? { label: info.label } : {}) }, t), href: info.url, ...labelled });
    }
  }
  return entries;
}
