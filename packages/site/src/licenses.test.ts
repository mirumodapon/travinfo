import { describe, expect, it } from 'vitest';
import { readLicense } from './licenses.js';

describe('readLicense', () => {
  it('serves a bundled license by its output path', async () => {
    expect(await readLicense('licenses/chiron-goround-tc.txt')).toContain('SIL OPEN FONT LICENSE Version 1.1');
  });

  it('refuses unknown names and paths that leave the folder', async () => {
    expect(await readLicense('licenses/missing.txt')).toBeUndefined();
    expect(await readLicense('licenses/../package.txt')).toBeUndefined();
    expect(await readLicense('index.html')).toBeUndefined();
  });
});
