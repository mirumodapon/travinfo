import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createPlaceIndex } from '../place/place-index.js';
import { createFixture, md, type Fixture } from '../test/fixture.js';
import { plan, trip } from '../test/booklets.js';
import { loadPlanDetail, loadTripDetail } from './load.js';

const places = createPlaceIndex([
  { id: 'arashiyama', name: '嵐山', aliases: [], links: [], html: '' },
  { id: 'gion', name: '祇園', aliases: [], links: [], html: '' },
]);
const kyoto = trip('kyoto', '2026-11-20', '2026-11-22');
const ski = plan('ski', '滑雪', { days: 2 });

let fixture: Fixture;
beforeEach(async () => {
  fixture = await createFixture();
});
afterEach(() => fixture.cleanup());

const day = (stops: string, body = '') => md(`title: 第一天\nstops:\n${stops}`, body);

describe('loadTripDetail', () => {
  it('loads days in order with rendered bodies, memos and todos', async () => {
    await fixture.write(
      'travels/kyoto/days/02.md',
      day('  - { time: "18:00", place: gion }', '晚上散步 ![](../photos/gion.jpg)'),
    );
    await fixture.write(
      'travels/kyoto/days/1.md',
      day('  - { time: "09:00", end: "11:30", place: arashiyama, note: 早點到 }\n  - { time: "18:00", place: gion }'),
    );
    await fixture.write('travels/kyoto/photos/gion.jpg', 'jpg');
    await fixture.write('travels/kyoto/memos/01-flight.md', md('title: 航班\ncatalog: 交通', '**CI 152**'));
    await fixture.write('travels/kyoto/memos/02-wifi.md', md('title: 網卡'));
    await fixture.write('travels/kyoto/todos.md', '## 出發前\n- [ ] 換日幣\n- [x] 訂房');

    const { detail, problems } = await loadTripDetail(fixture.root, kyoto, places, '/');

    expect(problems).toEqual([]);
    expect(detail.days.map((d) => d.number)).toEqual([1, 2]);
    expect(detail.days[0]?.stops[0]).toEqual({ time: '09:00', end: '11:30', place: 'arashiyama', note: '早點到' });
    expect(detail.days[1]?.html).toContain('src="/travels/kyoto/photos/gion.jpg"');
    expect(detail.memos).toEqual([
      { slug: '01-flight', title: '航班', catalog: '交通', html: '<p><strong>CI 152</strong></p>' },
      { slug: '02-wifi', title: '網卡', html: '' },
    ]);
    expect(detail.todos[0]?.items.map((item) => item.done)).toEqual([false, true]);
  });

  it('reports images and links in the body that point to missing files', async () => {
    await fixture.write('travels/kyoto/photos/ok.jpg', 'jpg');
    await fixture.write(
      'travels/kyoto/days/01.md',
      day('  - { time: "09:00", place: gion }', '![](../photos/ok.jpg) ![](../photos/gone.jpg) [票](../tickets/a.pdf) [官網](https://example.com) [跳到](#top)'),
    );
    await fixture.write('travels/kyoto/memos/a.md', md('title: 外面', '![](../../../secret.png)'));
    const { problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems.map((problem) => `${problem.file} ${problem.message}`)).toEqual([
      expect.stringMatching(/^travels\/kyoto\/memos\/a\.md 找不到引用的檔案 \.\.\/\.\.\/\.\.\/secret\.png（不能指到資料夾外面）/),
      expect.stringMatching(/^travels\/kyoto\/days\/01\.md 找不到引用的檔案 \.\.\/photos\/gone\.jpg/),
      expect.stringMatching(/^travels\/kyoto\/days\/01\.md 找不到引用的檔案 \.\.\/tickets\/a\.pdf/),
    ]);
  });

  it('reports Markdown files outside the known places', async () => {
    await fixture.write('travels/kyoto/memo/a.md', md('title: 打錯資料夾'));
    await fixture.write('travels/kyoto/notes.md', '筆記');
    await fixture.write('travels/kyoto/days/extra/01.md', '多一層');
    const { problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems.map((problem) => problem.file)).toEqual([
      'travels/kyoto/days/extra/01.md',
      'travels/kyoto/memo/a.md',
      'travels/kyoto/notes.md',
    ]);
  });

  it('returns empty content when the folders are missing', async () => {
    const { detail, problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems).toEqual([]);
    expect(detail).toEqual({ days: [], places: [], memos: [], todos: [] });
  });

  const problemsFor = async (files: Record<string, string>): Promise<string[]> => {
    for (const [path, content] of Object.entries(files)) await fixture.write(path, content);
    const { problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    return problems.map((problem) => `${problem.file} ${problem.message}`);
  };

  it('rejects day numbers outside the trip and duplicates', async () => {
    expect(
      await problemsFor({
        'travels/kyoto/days/04.md': day('  - { time: "09:00", place: gion }'),
        'travels/kyoto/days/0.md': day('  - { time: "09:00", place: gion }'),
        'travels/kyoto/days/1.md': day('  - { time: "09:00", place: gion }'),
        'travels/kyoto/days/01.md': day('  - { time: "09:00", place: gion }'),
        'travels/kyoto/days/first.md': day('  - { time: "09:00", place: gion }'),
      }),
    ).toEqual([
      'travels/kyoto/days/0.md 第 0 天超出範圍，這份小書共 3 天',
      'travels/kyoto/days/04.md 第 4 天超出範圍，這份小書共 3 天',
      'travels/kyoto/days/1.md 和 travels/kyoto/days/01.md 都是第 1 天，請保留一個',
      'travels/kyoto/days/first.md 檔名要是第幾天的數字，例如 01.md',
    ]);
  });

  it.each([
    ['a malformed time', '  - { time: "9:00", place: gion }', /stops\.0\.time：時間格式/],
    ['an end before the time', '  - { time: "10:00", end: "09:00", place: gion }', /stops\.0\.end：end 要晚於 time/],
    ['stops out of order', '  - { time: "10:00", place: gion }\n  - { time: "09:00", place: gion }', /第 2 站 09:00 早於第 1 站 10:00/],
  ])('rejects a day with %s', async (_, stops, expected) => {
    const messages = await problemsFor({ 'travels/kyoto/days/01.md': day(stops) });
    expect(messages).toEqual([expect.stringMatching(expected)]);
  });

  it('accepts stops with a title, kind and move instead of a place', async () => {
    await fixture.write(
      'travels/kyoto/days/01.md',
      day('  - { time: "08:00", title: 星宇 JX804, kind: flight, move: 電車約 40 分 }\n  - { time: "10:00", place: gion, kind: food }'),
    );
    const { detail, problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems).toEqual([]);
    expect(detail.days[0]?.stops[0]).toEqual({ time: '08:00', title: '星宇 JX804', kind: 'flight', move: '電車約 40 分' });
  });

  it('keeps a place that is not in places/ as its written name', async () => {
    await fixture.write('travels/kyoto/days/01.md', day('  - { time: "12:00", place: 錦市場旁的拉麵店 }'));
    const { detail, problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems).toEqual([]);
    expect(detail.days[0]?.stops[0]).toEqual({ time: '12:00', place: '錦市場旁的拉麵店' });
  });

  it('requires a place or title and a known kind', async () => {
    expect(
      await problemsFor({
        'travels/kyoto/days/01.md': day('  - { time: "08:00", note: 只有備註 }\n  - { time: "09:00", place: gion, kind: spa }'),
      }),
    ).toEqual([
      'travels/kyoto/days/01.md stops.0.place：每一站要有 place 或 title',
      'travels/kyoto/days/01.md stops.1.kind：要是 flight、train、bus、car、walk、ferry、food、cafe、sight、shopping、hotel、activity 其中之一',
    ]);
  });

  it('accepts info that points to places, memos and links, with labels', async () => {
    await fixture.write('travels/kyoto/memos/tickets.md', md('title: 門票'));
    await fixture.write(
      'travels/kyoto/days/01.md',
      day(
        '  - time: "09:00"\n    place: gion\n    info:\n      - { place: arashiyama, label: 下一站 }\n      - { memo: tickets }\n      - { url: "https://gion.example/", label: 官網 }\n  - time: "12:00"\n    title: 午餐\n    info: { memo: tickets }',
      ),
    );
    const { detail, problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems).toEqual([]);
    expect(detail.days[0]?.stops.map((stop) => stop.info)).toEqual([
      [{ place: 'arashiyama', label: '下一站' }, { memo: 'tickets' }, { url: 'https://gion.example/', label: '官網' }],
      [{ memo: 'tickets' }],
    ]);
  });

  it('rejects info with no target, two targets, or unknown places and memos', async () => {
    expect(
      await problemsFor({
        'travels/kyoto/days/01.md': day(
          '  - time: "09:00"\n    place: gion\n    info:\n      - { label: 空的 }\n      - { place: gion, memo: tickets }\n      - { place: nowhere }\n      - { memo: tickets }',
        ),
      }),
    ).toEqual([
      'travels/kyoto/days/01.md stops.0.info.0：每一項要有 place、memo、url 其中一個，而且只能一個',
      'travels/kyoto/days/01.md stops.0.info.1：每一項要有 place、memo、url 其中一個，而且只能一個',
    ]);
    expect(
      await problemsFor({
        'travels/kyoto/days/01.md': day('  - time: "09:00"\n    place: gion\n    info:\n      - { place: nowhere }\n      - { memo: tickets }'),
      }),
    ).toEqual([
      'travels/kyoto/days/01.md stops.0.info.0.place：找不到地點 nowhere，請確認 places/ 裡有 nowhere.md',
      'travels/kyoto/days/01.md stops.0.info.1.memo：找不到備忘錄 tickets，請確認 memos/ 裡有 tickets.md',
    ]);
  });

  it('loads places that belong only to the trip and lets stops use them', async () => {
    await fixture.write('travels/kyoto/places/小吃/ramen.md', md('name: 拉麵店\nparent: gion', '![](photo.jpg)'));
    await fixture.write('travels/kyoto/places/小吃/photo.jpg', 'jpg');
    await fixture.write('travels/kyoto/days/01.md', day('  - time: "12:00"\n    place: ramen\n    info: { place: ramen }'));
    const { detail, problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems).toEqual([]);
    expect(detail.places.map((place) => [place.id, place.parent])).toEqual([['ramen', 'gion']]);
    expect(detail.places[0]?.html).toContain('src="/travels/kyoto/places/小吃/photo.jpg"');
  });

  it('rejects trip places that reuse a shared id or have an unknown parent', async () => {
    expect(
      await problemsFor({
        'travels/kyoto/places/gion.md': md('name: 祇園'),
        'travels/kyoto/places/ramen.md': md('name: 拉麵店\nparent: osaka'),
      }),
    ).toEqual([
      'travels/kyoto/places/gion.md 地點 id「gion」已經在共用的 places/ 裡；id 取自檔名，請改這個檔名，或直接引用共用的地點',
      'travels/kyoto/places/ramen.md parent：找不到地點 osaka，請確認這份小書的 places/ 或共用的 places/ 裡有 osaka.md',
    ]);
  });

  it('accepts memo references that point to a heading by text or id', async () => {
    await fixture.write('travels/kyoto/memos/transport.md', md('title: 交通', '## 508 公車\n\n## 回程'));
    await fixture.write(
      'travels/kyoto/days/01.md',
      day('  - time: "09:00"\n    place: gion\n    info:\n      - { memo: transport#508 公車 }\n      - { memo: "transport#回程" }'),
    );
    const { problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems).toEqual([]);
  });

  it('rejects a memo reference to a heading that does not exist', async () => {
    expect(
      await problemsFor({
        'travels/kyoto/memos/transport.md': md('title: 交通', '## 508 公車'),
        'travels/kyoto/memos/wifi.md': md('title: 網卡', '沒有標題'),
        'travels/kyoto/days/01.md': day('  - time: "09:00"\n    place: gion\n    info:\n      - { memo: transport#去程 }\n      - { memo: wifi#設定 }'),
      }),
    ).toEqual([
      'travels/kyoto/days/01.md stops.0.info.0.memo：備忘錄 transport 裡找不到標題「去程」，可以用的有：508-公車',
      'travels/kyoto/days/01.md stops.0.info.1.memo：備忘錄 wifi 裡找不到標題「設定」，這則備忘錄沒有標題',
    ]);
  });

  it('sorts memos by order, then file name, and keeps refOnly', async () => {
    await fixture.write('travels/kyoto/memos/a.md', md('title: A'));
    await fixture.write('travels/kyoto/memos/b.md', md('title: B\norder: 2'));
    await fixture.write('travels/kyoto/memos/c.md', md('title: C\norder: -1\nrefOnly: true'));
    await fixture.write('travels/kyoto/memos/d.md', md('title: D'));
    await fixture.write('travels/kyoto/days/01.md', day('  - time: "09:00"\n    place: gion\n    info: { memo: c }'));
    const { detail, problems } = await loadTripDetail(fixture.root, kyoto, places, '/');
    expect(problems).toEqual([]);
    expect(detail.memos.map((memo) => [memo.slug, memo.refOnly])).toEqual([
      ['c', true],
      ['b', undefined],
      ['a', undefined],
      ['d', undefined],
    ]);
  });

  it('rejects a refOnly memo that no stop references', async () => {
    expect(await problemsFor({ 'travels/kyoto/memos/secret.md': md('title: 只給引用\nrefOnly: true') })).toEqual([
      'travels/kyoto/memos/secret.md refOnly 的備忘錄不會出現在備忘錄列表，但沒有任何一站的 info 引用它；請引用它，或拿掉 refOnly',
    ]);
  });

  it('requires a memo title', async () => {
    expect(await problemsFor({ 'travels/kyoto/memos/a.md': md('subject: x') })).toEqual([
      'travels/kyoto/memos/a.md title：必填',
      'travels/kyoto/memos/a.md 無法識別的鍵值："subject"',
    ]);
  });
});

describe('loadPlanDetail', () => {
  it('loads days by plan length and rejects memos and todos', async () => {
    await fixture.write('booklets/ski/days/02.md', day('  - { time: "09:00", place: gion }'));
    await fixture.write('booklets/ski/days/03.md', day('  - { time: "09:00", place: gion }'));
    await fixture.write('booklets/ski/todos.md', '- [ ] x');

    const { detail, problems } = await loadPlanDetail(fixture.root, ski, places, '/');

    expect(detail.days.map((d) => d.number)).toEqual([2]);
    expect(problems.map((problem) => problem.file)).toEqual(['booklets/ski/todos.md', 'booklets/ski/days/03.md']);
  });

  it('loads places that belong only to the plan', async () => {
    await fixture.write('booklets/ski/places/lodge.md', md('name: 山屋'));
    await fixture.write('booklets/ski/days/01.md', day('  - { time: "09:00", place: lodge }'));
    const { detail, problems } = await loadPlanDetail(fixture.root, ski, places, '/');
    expect(problems).toEqual([]);
    expect(detail.places.map((place) => place.id)).toEqual(['lodge']);
  });

  it('rejects info that points to a memo, since plans have none', async () => {
    await fixture.write('booklets/ski/days/01.md', day('  - time: "09:00"\n    place: gion\n    info: { memo: tickets }'));
    const { problems } = await loadPlanDetail(fixture.root, ski, places, '/');
    expect(problems).toEqual([
      { file: 'booklets/ski/days/01.md', message: 'stops.0.info.0.memo：只有旅程（travels/）有備忘錄，行程規劃不能引用' },
    ]);
  });
});
