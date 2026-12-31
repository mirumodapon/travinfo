import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createFixture, md, type Fixture } from '../test/fixture.js';
import { loadPlaces } from './load.js';
import { createPlaceIndex } from './place-index.js';

let fixture: Fixture;
beforeEach(async () => {
  fixture = await createFixture();
});
afterEach(() => fixture.cleanup());

describe('loadPlaces', () => {
  it('takes the id from the file name regardless of folders', async () => {
    await fixture.write('places/japan.md', md('name: 日本'));
    await fixture.write('places/關西/寺社/kinkakuji.md', md('name: 金閣寺\nparent: kyoto'));
    await fixture.write('places/kyoto.md', md('name: 京都\nparent: japan\naliases: [Kyoto]'));

    const { places, problems } = await loadPlaces(fixture.root);

    expect(problems).toEqual([]);
    expect(places.map((place) => place.id).sort()).toEqual(['japan', 'kinkakuji', 'kyoto']);
    expect(places.find((place) => place.id === 'kyoto')?.aliases).toEqual(['Kyoto']);
  });

  it('renders the body as the introduction with images relative to the file', async () => {
    await fixture.write('places/關西/gion.md', md('name: 祇園', '傍晚最熱鬧。\n\n![](photos/street.jpg)'));
    await fixture.write('places/關西/photos/street.jpg', 'jpg');
    const { places } = await loadPlaces(fixture.root, '/travel/');
    expect(places[0]?.html).toContain('<p>傍晚最熱鬧。</p>');
    expect(places[0]?.html).toContain('src="/travel/places/關西/photos/street.jpg"');
  });

  it('accepts an http link to an introduction and rejects other values', async () => {
    await fixture.write('places/gion.md', md('name: 祇園\nlink: https://ja.wikipedia.org/wiki/祇園'));
    await fixture.write('places/bad.md', md('name: 壞\nlink: javascript:alert(1)'));
    const { places, problems } = await loadPlaces(fixture.root);
    expect(places.find((place) => place.id === 'gion')?.links).toEqual([{ url: 'https://ja.wikipedia.org/wiki/祇園' }]);
    expect(problems).toEqual([expect.objectContaining({ message: expect.stringMatching(/link.*http 或 https/) })]);
  });

  it('accepts several links, each with an optional label', async () => {
    await fixture.write(
      'places/gion.md',
      md('name: 祇園\nlink:\n  - https://maps.app.goo.gl/abc\n  - { label: 官網, url: "https://gion.example/" }'),
    );
    await fixture.write('places/kyoto.md', md('name: 京都\nlink: { label: 觀光協會, url: "https://kyoto.example/" }'));
    await fixture.write('places/nara.md', md('name: 奈良'));
    const { places, problems } = await loadPlaces(fixture.root);
    expect(problems).toEqual([]);
    expect(places.map((place) => place.links)).toEqual([
      [{ url: 'https://maps.app.goo.gl/abc' }, { label: '官網', url: 'https://gion.example/' }],
      [{ label: '觀光協會', url: 'https://kyoto.example/' }],
      [],
    ]);
  });

  it('rejects a link entry with unknown keys or a bad url', async () => {
    await fixture.write('places/gion.md', md('name: 祇園\nlink:\n  - { name: 官網, url: "https://gion.example/" }\n  - { label: 壞, url: ftp://x }'));
    const { problems } = await loadPlaces(fixture.root);
    expect(problems.map((problem) => problem.message)).toEqual([
      expect.stringMatching(/^link\.0：.*"name"/),
      expect.stringMatching(/^link\.1\.url：要是 http 或 https/),
    ]);
  });

  it('keeps the license a place declares', async () => {
    await fixture.write('places/gion.md', md('name: 祇園\nlicense: CC BY-SA 4.0'));
    const { places } = await loadPlaces(fixture.root);
    expect(places[0]?.license).toBe('CC BY-SA 4.0');
  });

  it('reports an introduction image that does not exist', async () => {
    await fixture.write('places/gion.md', md('name: 祇園', '![](street%20view.jpg)'));
    const { problems } = await loadPlaces(fixture.root);
    expect(problems).toEqual([{ file: 'places/gion.md', message: expect.stringContaining('找不到引用的檔案 street view.jpg') }]);
  });

  it('returns no places when the folder is missing', async () => {
    expect(await loadPlaces(fixture.root)).toEqual({ places: [], problems: [] });
  });

  it('reports duplicate ids with both paths', async () => {
    await fixture.write('places/a/kyoto.md', md('name: 京都'));
    await fixture.write('places/b/kyoto.md', md('name: 京都'));

    const { problems } = await loadPlaces(fixture.root);

    expect(problems).toHaveLength(1);
    expect(problems[0]?.file).toBe('places/b/kyoto.md');
    expect(problems[0]?.message).toContain('places/a/kyoto.md');
  });

  it('reports a missing parent', async () => {
    await fixture.write('places/kyoto.md', md('name: 京都\nparent: japan'));

    const { problems } = await loadPlaces(fixture.root);

    expect(problems).toEqual([
      { file: 'places/kyoto.md', message: 'parent：找不到地點 japan，請確認 places/ 裡有 japan.md' },
    ]);
  });

  it('reports a parent cycle once', async () => {
    await fixture.write('places/a.md', md('name: A\nparent: b'));
    await fixture.write('places/b.md', md('name: B\nparent: c'));
    await fixture.write('places/c.md', md('name: C\nparent: a'));

    const { problems } = await loadPlaces(fixture.root);

    expect(problems).toEqual([{ file: 'places/a.md', message: 'parent 形成循環：a → b → c → a' }]);
  });

  it('reports invalid fields and missing frontmatter', async () => {
    await fixture.write('places/x.md', md('name: X\ncoordinates: { lat: 91, lng: 0 }'));
    await fixture.write('places/y.md', 'no frontmatter');
    await fixture.write('places/z.md', md('name: Z\ncolor: red'));

    const { problems } = await loadPlaces(fixture.root);

    expect(problems.map((problem) => problem.file)).toEqual(['places/x.md', 'places/y.md', 'places/z.md']);
    expect(problems[0]?.message).toMatch(/^coordinates\.lat/);
  });
});

describe('createPlaceIndex', () => {
  it('lists ancestors nearest first', () => {
    const index = createPlaceIndex([
      { id: 'japan', name: '日本', aliases: [], links: [], html: '' },
      { id: 'kyoto', name: '京都', parent: 'japan', aliases: [], links: [], html: '' },
      { id: 'kinkakuji', name: '金閣寺', parent: 'kyoto', aliases: [], links: [], html: '' },
    ]);

    expect(index.ancestors('kinkakuji').map((place) => place.id)).toEqual(['kyoto', 'japan']);
    expect(index.ancestors('japan')).toEqual([]);
  });
});
