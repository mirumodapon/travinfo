import { describe, expect, it } from 'vitest';
import { createPlaceIndex } from '../place/place-index.js';
import { plan, trip } from '../test/booklets.js';
import { filterBooklets, type BookletTab } from './search.js';
import { sortBooklets } from './sort.js';
import { tripStatus } from './status.js';

const tokyoNoon = (date: string): Date => new Date(`${date}T03:00:00Z`);

describe('tripStatus', () => {
  const kyoto = trip('kyoto', '2026-11-20', '2026-11-24');

  it('counts days until the start', () => {
    expect(tripStatus(kyoto, tokyoNoon('2026-11-19'))).toEqual({ kind: 'upcoming', daysUntilStart: 1 });
    expect(tripStatus(kyoto, tokyoNoon('2026-10-31'))).toEqual({ kind: 'upcoming', daysUntilStart: 20 });
  });

  it('counts the day of the trip while it is on', () => {
    expect(tripStatus(kyoto, tokyoNoon('2026-11-20'))).toEqual({ kind: 'ongoing', dayNumber: 1 });
    expect(tripStatus(kyoto, tokyoNoon('2026-11-24'))).toEqual({ kind: 'ongoing', dayNumber: 5 });
  });

  it('ends after the last day', () => {
    expect(tripStatus(kyoto, tokyoNoon('2026-11-25'))).toEqual({ kind: 'past' });
  });

  it('uses the trip time zone instead of the device time zone', () => {
    const lateNightInTaipeiButMorningInTokyo = new Date('2026-11-19T15:30:00Z');
    expect(tripStatus(kyoto, lateNightInTaipeiButMorningInTokyo)).toEqual({ kind: 'ongoing', dayNumber: 1 });
  });
});

describe('sortBooklets', () => {
  it('puts trips not yet over first by start date, then past trips newest first, then plans by title', () => {
    const now = tokyoNoon('2026-11-21');
    const booklets = [
      plan('b', '北海道滑雪'),
      trip('past-old', '2025-03-01', '2025-03-05'),
      trip('future-far', '2027-04-01', '2027-04-03'),
      plan('a', '沖繩跳島'),
      trip('ongoing', '2026-11-20', '2026-11-24'),
      trip('past-recent', '2026-08-01', '2026-08-03'),
      trip('future-near', '2026-12-24', '2026-12-26'),
    ];

    expect(sortBooklets(booklets, now).map((booklet) => booklet.slug)).toEqual([
      'ongoing',
      'future-near',
      'future-far',
      'past-recent',
      'past-old',
      'b',
      'a',
    ]);
  });

  it('does not mutate the input', () => {
    const booklets = [trip('b', '2027-01-02', '2027-01-02'), trip('a', '2027-01-01', '2027-01-01')];
    sortBooklets(booklets, tokyoNoon('2026-11-21'));
    expect(booklets.map((booklet) => booklet.slug)).toEqual(['b', 'a']);
  });
});

describe('filterBooklets', () => {
  const places = createPlaceIndex([
    { id: 'japan', name: '日本', aliases: ['Japan'], links: [], html: '' },
    { id: 'kyoto', name: '京都', parent: 'japan', aliases: ['Kyoto', 'きょうと'], links: [], html: '' },
    { id: 'hokkaido', name: '北海道', parent: 'japan', aliases: [], links: [], html: '' },
    { id: 'taipei', name: '台北', aliases: ['Taipei'], links: [], html: '' },
  ]);
  const booklets = [
    trip('kyoto', '2026-11-20', '2026-11-24', { title: '京都賞楓', destinations: ['kyoto'], tags: ['美食'] }),
    trip('taipei', '2026-05-01', '2026-05-02', { title: 'Taipei Weekend', destinations: ['taipei'], tags: ['夜市'] }),
    plan('ski', '北海道滑雪', { destinations: ['hokkaido'], tags: ['滑雪', '美食'] }),
  ];
  const search = (text: string, tab: BookletTab = 'all'): string[] =>
    filterBooklets(booklets, { tab, text }, places).map((booklet) => booklet.slug);

  it('returns everything in the tab for an empty query', () => {
    expect(search('   ')).toEqual(['kyoto', 'taipei', 'ski']);
    expect(search('', 'trip')).toEqual(['kyoto', 'taipei']);
    expect(search('', 'plan')).toEqual(['ski']);
  });

  it('matches title, tags, destination names and aliases', () => {
    expect(search('賞楓')).toEqual(['kyoto']);
    expect(search('夜市')).toEqual(['taipei']);
    expect(search('台北')).toEqual(['taipei']);
    expect(search('きょうと')).toEqual(['kyoto']);
  });

  it('matches parent regions of a destination', () => {
    expect(search('日本')).toEqual(['kyoto', 'ski']);
    expect(search('japan')).toEqual(['kyoto', 'ski']);
  });

  it('ignores case and full-width forms', () => {
    expect(search('TAIPEI')).toEqual(['taipei']);
    expect(search('ｋｙｏｔｏ')).toEqual(['kyoto']);
  });

  it('requires every term to match', () => {
    expect(search('美食 日本')).toEqual(['kyoto', 'ski']);
    expect(search('美食　京都')).toEqual(['kyoto']);
    expect(search('美食 台北')).toEqual([]);
  });

  it('searches only within the current tab', () => {
    expect(search('美食', 'plan')).toEqual(['ski']);
    expect(search('美食', 'trip')).toEqual(['kyoto']);
  });
});
