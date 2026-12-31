import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import manifest from '../package.json' with { type: 'json' };
import { readBuildInfo, versionFile } from './version.js';

describe('readBuildInfo', () => {
  it('leaves the commit out outside a git checkout', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'travel-version-'));
    try {
      const info = await readBuildInfo(dir, new Date('2026-12-30T12:00:00Z'));
      expect(info).toEqual({ version: manifest.version, builtAt: '2026-12-30T12:00:00.000Z' });
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it('writes the info as the version file', () => {
    expect(JSON.parse(versionFile({ version: '1.0.0', builtAt: '2026-12-30T12:00:00.000Z', commit: 'abc1234' }))).toEqual({
      version: '1.0.0',
      builtAt: '2026-12-30T12:00:00.000Z',
      commit: 'abc1234',
    });
  });
});
