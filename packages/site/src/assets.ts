import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { glob } from 'tinyglobby';
import type { Booklet } from '@travinfo/core';
import { bookletFolder } from '@travinfo/core/node';

export async function copyBookletAssets(
  root: string,
  outDir: string,
  booklets: readonly Booklet[],
  skip: readonly string[] = [],
): Promise<void> {
  for (const booklet of booklets) {
    const folder = bookletFolder(booklet);
    const files = await glob('**/*', { cwd: join(root, folder), ignore: ['**/*.md'], dot: false });
    for (const file of files) {
      if (skip.includes(`${folder}/${file}`)) continue;
      await cp(join(root, folder, file), join(outDir, folder, file));
    }
  }
}

export async function copyPlaceAssets(root: string, outDir: string): Promise<void> {
  const files = await glob('**/*', { cwd: join(root, 'places'), ignore: ['**/*.md'], dot: false });
  for (const file of files) {
    await cp(join(root, 'places', file), join(outDir, 'places', file));
  }
}
