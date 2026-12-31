import { describe, expect, it } from 'vitest';
import { createPlaceIndex, type Place } from '@travinfo/core';
import { en } from './i18n/en.js';
import { zhHant as t } from './i18n/zh-hant.js';
import { linkLabel, opensList, placeEntries, stopInfo } from './info.js';

const place = (overrides: Partial<Place> = {}): Place => ({ id: 'gion', name: '祇園', aliases: [], links: [], html: '', ...overrides });
const href = (id: string) => `/places/${id}/`;

describe('linkLabel', () => {
  it('prefers the written label', () => {
    expect(linkLabel({ label: '官網', url: 'https://maps.app.goo.gl/x' }, t)).toBe('官網');
  });

  it.each([
    ['https://maps.app.goo.gl/abc', 'Google 地圖'],
    ['https://www.google.com/maps/place/x', 'Google 地圖'],
    ['https://goo.gl/maps/abc', 'Google 地圖'],
    ['https://ja.wikipedia.org/wiki/祇園', '維基百科'],
    ['https://www.example.com/a', 'example.com'],
  ])('names %s after its site', (url, expected) => {
    expect(linkLabel({ url }, t)).toBe(expected);
  });

  it('names sites in the interface language', () => {
    expect(linkLabel({ url: 'https://maps.app.goo.gl/abc' }, en)).toBe('Google Maps');
  });
});

describe('placeEntries', () => {
  const links = [{ url: 'https://maps.app.goo.gl/abc' }, { label: '官網', url: 'https://gion.example/' }];

  it('lists the introduction before the links', () => {
    expect(placeEntries(place({ html: '<p>x</p>', links }), href, t)).toEqual([
      { kind: 'place', label: '景點介紹', href: '/places/gion/' },
      { kind: 'link', label: 'Google 地圖', href: 'https://maps.app.goo.gl/abc' },
      { kind: 'link', label: '官網', href: 'https://gion.example/' },
    ]);
  });

  it('skips the introduction when the place has no text or no page', () => {
    expect(placeEntries(place(), href, t)).toEqual([]);
    expect(placeEntries(place({ html: '<p>x</p>' }), undefined, t)).toEqual([]);
  });

  it('uses the prefix alone for a single entry and joins it otherwise', () => {
    expect(placeEntries(place({ html: '<p>x</p>' }), href, t, '附近')).toEqual([{ kind: 'place', label: '附近', href: '/places/gion/' }]);
    expect(placeEntries(place({ links }), href, t, '祇園').map((entry) => entry.label)).toEqual(['祇園・Google 地圖', '祇園・官網']);
  });
});

describe('stopInfo', () => {
  const places = createPlaceIndex([
    place({ html: '<p>x</p>', links: [{ url: 'https://maps.app.goo.gl/abc' }] }),
    place({ id: 'kiyomizu', name: '清水寺', html: '<p>y</p>' }),
    place({ id: 'nishiki', name: '錦市場', links: [{ url: 'https://maps.app.goo.gl/n' }, { label: '官網', url: 'https://nishiki.example/' }] }),
  ]);
  const memos = [{ slug: 'tickets', title: '門票', html: '' }];
  const targets = { t, places, placeHref: href, memos, memoHref: (slug: string) => `/memos/?memo=${slug}` };

  it('lists the stop place first, then each info entry in order', () => {
    const stop = {
      time: '09:00',
      place: 'gion',
      info: [{ memo: 'tickets', label: '預約' }, { place: 'kiyomizu' }, { place: 'nishiki', label: '午餐' }, { url: 'https://x.example/' }],
    };
    expect(stopInfo(stop, targets)).toEqual([
      { kind: 'place', label: '景點介紹', href: '/places/gion/' },
      { kind: 'link', label: 'Google 地圖', href: 'https://maps.app.goo.gl/abc' },
      { kind: 'memo', label: '預約', href: '/memos/?memo=tickets', labelled: true },
      { kind: 'place', label: '清水寺', href: '/places/kiyomizu/' },
      { kind: 'link', label: '午餐・Google 地圖', href: 'https://maps.app.goo.gl/n', labelled: true },
      { kind: 'link', label: '午餐・官網', href: 'https://nishiki.example/', labelled: true },
      { kind: 'link', label: 'x.example', href: 'https://x.example/' },
    ]);
  });

  it('links to a heading inside a memo', () => {
    const stop = { time: '09:00', title: '搭車', info: [{ memo: 'tickets#508 公車' }, { memo: 'tickets#回程', label: '回程' }] };
    expect(stopInfo(stop, targets)).toEqual([
      { kind: 'memo', label: '門票・508 公車', href: `/memos/?memo=tickets#${encodeURIComponent('508-公車')}` },
      { kind: 'memo', label: '回程', href: `/memos/?memo=tickets#${encodeURIComponent('回程')}`, labelled: true },
    ]);
  });

  it('uses the memo title and skips memos where there is no memo page', () => {
    const stop = { time: '09:00', title: '入場', info: [{ memo: 'tickets' }] };
    expect(stopInfo(stop, targets)).toEqual([{ kind: 'memo', label: '門票', href: '/memos/?memo=tickets' }]);
    expect(stopInfo(stop, { t, places })).toEqual([]);
  });
});

describe('opensList', () => {
  const entry = { kind: 'memo' as const, label: '門票', href: '/m/' };

  it('opens a single entry directly unless its label was written', () => {
    expect(opensList([entry])).toBe(false);
    expect(opensList([{ ...entry, labelled: true }])).toBe(true);
  });

  it('always lists several entries', () => {
    expect(opensList([entry, entry])).toBe(true);
    expect(opensList([])).toBe(false);
  });
});
