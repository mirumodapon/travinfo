import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createPlaceIndex } from '../place/place-index.js';
import { createFixture, md, type Fixture } from '../test/fixture.js';
import { loadBooklets } from './load.js';

const places = createPlaceIndex([
  { id: 'kyoto', name: '京都', aliases: [], links: [], html: '' },
  { id: 'hokkaido', name: '北海道', aliases: [], links: [], html: '' },
]);

const trip = `
title: 京都賞楓五日
startDate: 2026-11-20
endDate: 2026-11-24
timezone: Asia/Tokyo
destinations: [kyoto]
tags: [賞楓]
`;

const plan = `
title: 北海道滑雪
days: 7
destinations: [hokkaido]
`;

let fixture: Fixture;
beforeEach(async () => {
  fixture = await createFixture();
});
afterEach(() => fixture.cleanup());

const messagesFor = async (file: string): Promise<string[]> => {
  const { problems } = await loadBooklets(fixture.root, places);
  return problems.filter((problem) => problem.file === file).map((problem) => problem.message);
};

describe('loadBooklets', () => {
  it('loads trips from travels/ and plans from booklets/ with the folder as slug', async () => {
    await fixture.write('travels/2026-kyoto/index.md', md(trip));
    await fixture.write('booklets/hokkaido-ski/index.md', md(plan));

    const { booklets, problems } = await loadBooklets(fixture.root, places);

    expect(problems).toEqual([]);
    expect(booklets).toEqual([
      {
        type: 'trip',
        slug: '2026-kyoto',
        title: '京都賞楓五日',
        startDate: '2026-11-20',
        endDate: '2026-11-24',
        timezone: 'Asia/Tokyo',
        destinations: ['kyoto'],
        tags: ['賞楓'],
      },
      { type: 'plan', slug: 'hokkaido-ski', title: '北海道滑雪', days: 7, destinations: ['hokkaido'], tags: [] },
    ]);
  });

  it('treats missing folders as empty', async () => {
    expect(await loadBooklets(fixture.root, places)).toEqual({ booklets: [], problems: [] });
  });

  it('requires index.md in every folder', async () => {
    await fixture.write('travels/empty/notes.md', 'x');
    expect(await messagesFor('travels/empty/index.md')).toEqual(['找不到 index.md，每個資料夾都要有一個']);
  });

  it('rejects files placed directly in the folder', async () => {
    await fixture.write('travels/kyoto.md', md(trip));
    expect(await messagesFor('travels/kyoto.md')).toHaveLength(1);
  });

  it('rejects folder names that are not url safe', async () => {
    await fixture.write('travels/京都/index.md', md(trip));
    await fixture.write('travels/Kyoto/index.md', md(trip));
    const { problems } = await loadBooklets(fixture.root, places);
    expect(problems.map((problem) => problem.file)).toEqual(['travels/Kyoto', 'travels/京都']);
  });

  it.each([
    ['a missing field', trip.replace('title: 京都賞楓五日\n', ''), /^title：必填/],
    ['a malformed date', trip.replace('2026-11-20', '2026/11/20'), /^startDate：日期格式/],
    ['an impossible date', trip.replace('2026-11-20', '2026-02-30'), /^startDate：日期格式/],
    ['an end before the start', trip.replace('2026-11-24', '2026-11-19'), /^endDate：endDate 不能早於 startDate/],
    ['an unknown time zone', trip.replace('Asia/Tokyo', 'Tokyo'), /^timezone：/],
    ['an unknown destination', trip.replace('[kyoto]', '[osaka]'), /^destinations：找不到地點 osaka/],
  ])('rejects a trip with %s', async (_, frontmatter, expected) => {
    await fixture.write('travels/kyoto/index.md', md(frontmatter));
    expect(await messagesFor('travels/kyoto/index.md')).toEqual([expect.stringMatching(expected)]);
  });

  it('reports unknown destinations together with schema problems', async () => {
    await fixture.write('booklets/ski/index.md', md(plan.replace('days: 7', 'days: 0').replace('[hokkaido]', '[hokkaido, niseko]')));
    expect(await messagesFor('booklets/ski/index.md')).toEqual([
      expect.stringMatching(/^days：/),
      'destinations：找不到地點 niseko，請確認 places/ 裡有 niseko.md',
    ]);
  });

  it('keeps the license each booklet declares', async () => {
    await fixture.write('travels/2026-kyoto/index.md', md(`${trip}license: CC BY 4.0\n`));
    await fixture.write('booklets/hokkaido/index.md', md(`${plan}license: "  "\n`));
    const { booklets } = await loadBooklets(fixture.root, places);
    expect(booklets.find((booklet) => booklet.slug === '2026-kyoto')).toMatchObject({ license: 'CC BY 4.0' });
    expect(await messagesFor('booklets/hokkaido/index.md')).toEqual([expect.stringMatching(/license.*不能是空的/)]);
  });

  it('accepts a banner image inside the folder', async () => {
    await fixture.write('travels/2026-kyoto/index.md', md(`${trip}banner: photos/cover.jpg\n`));
    await fixture.write('travels/2026-kyoto/photos/cover.jpg', 'jpg');
    const { booklets, problems } = await loadBooklets(fixture.root, places);
    expect(problems).toEqual([]);
    expect(booklets[0]).toMatchObject({ banner: 'photos/cover.jpg' });
  });

  it('reports a banner that does not exist', async () => {
    await fixture.write('booklets/hokkaido-ski/index.md', md(`${plan}banner: banner.jpg\n`));
    expect(await messagesFor('booklets/hokkaido-ski/index.md')).toEqual([
      'banner：找不到 booklets/hokkaido-ski/banner.jpg，圖片要放在這份小書的資料夾裡',
    ]);
  });

  it('rejects banners outside the folder or in other formats', async () => {
    await fixture.write('travels/2026-kyoto/index.md', md(`${trip}banner: ../other/banner.jpg\n`));
    await fixture.write('booklets/hokkaido-ski/index.md', md(`${plan}banner: banner.gif\n`));
    expect(await messagesFor('travels/2026-kyoto/index.md')).toEqual(['banner：要是資料夾裡的相對路徑，例如 banner.jpg']);
    expect(await messagesFor('booklets/hokkaido-ski/index.md')).toEqual(['banner：要是 jpg、png、webp 或 avif 圖片']);
  });

  it('explains a trip that has days', async () => {
    await fixture.write('travels/kyoto/index.md', md(`${trip}\ndays: 5`));
    const messages = await messagesFor('travels/kyoto/index.md');
    expect(messages).toHaveLength(2);
    expect(messages[1]).toContain('請移到 booklets/');
  });

  it('explains a plan that has dates', async () => {
    await fixture.write('booklets/ski/index.md', md(`${plan}\nstartDate: 2026-01-01`));
    const messages = await messagesFor('booklets/ski/index.md');
    expect(messages.at(-1)).toContain('請移到 travels/');
  });

  it.each([['0'], ['1.5'], ['"7"']])('rejects a plan with days: %s', async (days) => {
    await fixture.write('booklets/ski/index.md', md(plan.replace('days: 7', `days: ${days}`)));
    expect(await messagesFor('booklets/ski/index.md')).toEqual([expect.stringMatching(/^days：/)]);
  });
});
