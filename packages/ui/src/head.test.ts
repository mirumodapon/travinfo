import { describe, expect, it } from 'vitest';
import type { SiteBundle } from './site.js';
import { pageHead } from './head.js';
import { en } from './i18n/en.js';

const site = {
  config: { title: '旅遊小書', lang: 'zh-Hant-TW', base: '/travel/' },
  booklets: [
    { type: 'trip', slug: 'kyoto', title: '京都', startDate: '2026-11-20', endDate: '2026-11-24', timezone: 'Asia/Tokyo', destinations: [], tags: [] },
    { type: 'plan', slug: 'tainan', title: '台南', days: 3, destinations: [], tags: [] },
  ],
  places: [],
  details: { trips: {}, plans: {} },
  version: '1.0.0',
  builtAt: '2026-12-30T00:00:00Z',
  pwa: true,
} as unknown as SiteBundle;

describe('pageHead', () => {
  it('links a trip page to its own manifest', () => {
    expect(pageHead(site, '/travel/travels/kyoto/memos/')).toEqual({
      title: '京都 | 旅遊小書',
      trip: { slug: 'kyoto', title: '京都', manifest: '/travel/travels/kyoto/manifest.webmanifest', appleIcon: '/travel/travels/kyoto/icons/icon-180.png' },
    });
  });

  it('leaves the manifest out when the site has no pwa', () => {
    expect(pageHead({ ...site, pwa: false }, '/travel/travels/kyoto/').trip).toBeUndefined();
  });

  it('titles the other pages', () => {
    expect(pageHead(site, '/travel/')).toEqual({ title: '旅遊小書' });
    expect(pageHead(site, '/travel/booklets/tainan/')).toEqual({ title: '台南 | 旅遊小書' });
    expect(pageHead(site, '/travel/settings/')).toEqual({ title: '設定 | 旅遊小書' });
    expect(pageHead(site, '/travel/travels/tainan/')).toEqual({ title: '找不到這頁 | 旅遊小書' });
    expect(pageHead(site, '/travel/settings/', en)).toEqual({ title: 'Settings | 旅遊小書' });
  });
});
