import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadConfig } from './load-config.js';

let root: string;
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'travinfo-config-'));
  await writeFile(join(root, 'travinfo.config.ts'), "export default { title: '旅遊小書', base: '/trips/' };\n");
});
afterEach(() => rm(root, { recursive: true, force: true }));

describe('loadConfig', () => {
  it('reads the config file', async () => {
    expect((await loadConfig(root)).base).toBe('/trips/');
  });

  it('reports config problems with the file name', async () => {
    await writeFile(join(root, 'travinfo.config.ts'), "export default { title: '', color: 'red' };\n");
    await expect(loadConfig(root)).rejects.toThrow(/travinfo\.config\.ts: title/);
  });

  it('lets the command line replace the base', async () => {
    expect((await loadConfig(root, { base: '/travinfo/' })).base).toBe('/travinfo/');
    await expect(loadConfig(root, { base: 'travinfo' })).rejects.toThrow(/base 要以 \/ 開頭/);
  });
});
