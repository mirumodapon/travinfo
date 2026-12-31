import { describe, expect, it } from 'vitest';
import { defaultLocale, resolveLocale } from './locale.js';

describe('resolveLocale', () => {
  it('uses an explicit choice regardless of the browser', () => {
    expect(resolveLocale('en', ['zh-TW'], 'zh-Hant')).toBe('en');
    expect(resolveLocale('zh-Hant', ['en-US'], 'en')).toBe('zh-Hant');
  });

  it('follows the first supported browser language', () => {
    expect(resolveLocale('system', ['ja-JP', 'en-GB', 'zh-TW'], 'zh-Hant')).toBe('en');
    expect(resolveLocale('system', ['zh-HK'], 'en')).toBe('zh-Hant');
  });

  it('falls back when no browser language is supported', () => {
    expect(resolveLocale('system', ['ja-JP', 'ko'], 'zh-Hant')).toBe('zh-Hant');
    expect(resolveLocale('system', [], 'en')).toBe('en');
  });
});

describe('defaultLocale', () => {
  it('derives the fallback from the site language', () => {
    expect(defaultLocale('zh-Hant-TW')).toBe('zh-Hant');
    expect(defaultLocale('en')).toBe('en');
    expect(defaultLocale('ja')).toBe('en');
  });
});
