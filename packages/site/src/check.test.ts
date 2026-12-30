import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resolveTravelConfig } from '@travinfo/core/node';
import { checkSite } from './check.js';

let root: string;
const config = resolveTravelConfig({ title: '旅遊小書' });

async function write(file: string, text: string): Promise<void> {
  await mkdir(dirname(join(root, file)), { recursive: true });
  await writeFile(join(root, file), text);
}

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'travinfo-check-'));
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  await write('places/naha.md', '---\nname: 那霸\n---\n');
  await write(
    'travels/2027-okinawa/index.md',
    '---\ntitle: 沖繩\nstartDate: 2027-01-01\nendDate: 2027-01-02\ntimezone: Asia/Tokyo\ndestinations: [naha]\n---\n',
  );
  await write('travels/2027-okinawa/days/01.md', '---\nstops:\n  - { time: "10:00", place: naha }\n---\n第一天。\n');
});
afterEach(async () => {
  vi.restoreAllMocks();
  await rm(root, { recursive: true, force: true });
});

describe('checkSite', () => {
  it('summarises valid content', async () => {
    expect(await checkSite(root, config)).toBe('檢查通過：設定檔、1 個旅程、0 個規劃、1 個地點');
  });

  it('lists every problem with its file', async () => {
    await write('travels/2027-okinawa/days/02.md', '---\nstops:\n  - { time: "9:00", place: naha }\n---\n![](../missing.jpg)\n');
    await write('places/broken.md', 'no frontmatter');
    await expect(checkSite(root, config)).rejects.toThrow(/places\/broken\.md: [\s\S]*travels\/2027-okinawa\/days\/02\.md: stops\.0\.time/);
  });
});
