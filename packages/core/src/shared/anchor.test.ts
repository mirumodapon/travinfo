import { describe, expect, it } from 'vitest';
import { parseMemoRef, slugifyHeading, uniqueSlugs } from './anchor.js';

describe('slugifyHeading', () => {
  it('keeps letters and numbers in any script and joins words with -', () => {
    expect(slugifyHeading(' 508 公車（冷氣） ')).toBe('508-公車冷氣');
    expect(slugifyHeading('Check-in & Wi-Fi!')).toBe('check-in-wi-fi');
  });
});

describe('uniqueSlugs', () => {
  it('numbers repeated headings and names empty ones', () => {
    expect(uniqueSlugs(['交通', '交通', '!!', '交通'])).toEqual(['交通', '交通-1', 'section', '交通-2']);
  });
});

describe('parseMemoRef', () => {
  it('splits the memo file name from a heading written as text or id', () => {
    expect(parseMemoRef('transport')).toEqual({ slug: 'transport' });
    expect(parseMemoRef('transport#508 公車')).toEqual({ slug: 'transport', anchor: '508-公車' });
    expect(parseMemoRef('transport#508-公車')).toEqual({ slug: 'transport', anchor: '508-公車' });
    expect(parseMemoRef('transport#')).toEqual({ slug: 'transport' });
  });
});
