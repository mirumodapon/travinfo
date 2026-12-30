import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { copyLicenses, licensesDir, readLicense } from './licenses.js';

const app = join(process.cwd(), 'apps', 'travel');

describe('licenses', () => {
  it('finds the licenses folder at the workspace root', async () => {
    expect(await licensesDir(app)).toBe(join(process.cwd(), 'licenses'));
  });

  it('serves a license by its output path', async () => {
    expect(await readLicense(app, 'licenses/chiron-goround-tc.txt')).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });

  it('refuses unknown names and paths that leave the folder', async () => {
    expect(await readLicense(app, 'licenses/missing.txt')).toBeUndefined();
    expect(await readLicense(app, 'licenses/../package.txt')).toBeUndefined();
    expect(await readLicense(app, 'index.html')).toBeUndefined();
  });

  it('copies every license into the build as text', async () => {
    const out = await mkdtemp(join(tmpdir(), 'travinfo-licenses-'));
    try {
      expect(await copyLicenses(app, out)).toEqual(['chiron-goround-tc']);
    } finally {
      await rm(out, { recursive: true, force: true });
    }
  });
});
