import { describe, expect, it } from 'vitest';
import type { Place } from '@travinfo/core';
import { linkLabel, placeEntries } from './info.js';

const place = (overrides: Partial<Place> = {}): Place => ({ id: 'gion', name: '祇園', aliases: [], links: [], html: '', ...overrides });
const href = (id: string) => `/places/${id}/`;

describe('linkLabel', () => {
  it('prefers the written label', () => {
    expect(linkLabel({ label: '官網', url: 'https://maps.app.goo.gl/x' })).toBe('官網');
  });

  it.each([
    ['https://maps.app.goo.gl/abc', 'Google 地圖'],
    ['https://www.google.com/maps/place/x', 'Google 地圖'],
    ['https://goo.gl/maps/abc', 'Google 地圖'],
    ['https://ja.wikipedia.org/wiki/祇園', '維基百科'],
    ['https://www.example.com/a', 'example.com'],
  ])('names %s after its site', (url, expected) => {
    expect(linkLabel({ url })).toBe(expected);
  });
});

describe('placeEntries', () => {
  const links = [{ url: 'https://maps.app.goo.gl/abc' }, { label: '官網', url: 'https://gion.example/' }];

  it('lists the introduction before the links', () => {
    expect(placeEntries(place({ html: '<p>x</p>', links }), href)).toEqual([
      { kind: 'place', label: '景點介紹', href: '/places/gion/' },
      { kind: 'link', label: 'Google 地圖', href: 'https://maps.app.goo.gl/abc' },
      { kind: 'link', label: '官網', href: 'https://gion.example/' },
    ]);
  });

  it('skips the introduction when the place has no text or no page', () => {
    expect(placeEntries(place(), href)).toEqual([]);
    expect(placeEntries(place({ html: '<p>x</p>' }), undefined)).toEqual([]);
  });

  it('uses the prefix alone for a single entry and joins it otherwise', () => {
    expect(placeEntries(place({ html: '<p>x</p>' }), href, '附近')).toEqual([{ kind: 'place', label: '附近', href: '/places/gion/' }]);
    expect(placeEntries(place({ links }), href, '祇園').map((entry) => entry.label)).toEqual(['祇園・Google 地圖', '祇園・官網']);
  });
});
