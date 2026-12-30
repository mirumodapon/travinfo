import { cp } from 'node:fs/promises';
import { join } from 'node:path';
import { glob } from 'tinyglobby';
import type { Booklet } from '@travel/core';
import { bookletFolder } from '@travel/core/node';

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
