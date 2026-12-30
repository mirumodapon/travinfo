import { afterEach, beforeEach, expect, it } from 'vitest';
import { loadSiteData } from './load-site-data.js';
import { DataError } from './shared/data-error.js';
import { createFixture, md, type Fixture } from './test/fixture.js';

let fixture: Fixture;
beforeEach(async () => {
  fixture = await createFixture();
});
afterEach(() => fixture.cleanup());

it('collects problems from places and booklets into one error', async () => {
  await fixture.write('places/kyoto.md', md('name: 京都\nparent: japan'));
  await fixture.write('booklets/ski/index.md', md('title: 滑雪\ndays: 3\ndestinations: [hokkaido]'));

  const error = await loadSiteData(fixture.root).catch((caught: unknown) => caught);

  expect(error).toBeInstanceOf(DataError);
  expect((error as DataError).problems.map((problem) => problem.file)).toEqual([
    'places/kyoto.md',
    'booklets/ski/index.md',
  ]);
  expect((error as DataError).message).toContain('資料有 2 個問題');
});
