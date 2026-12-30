import { cp, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { glob } from 'tinyglobby';

export async function copyLicenses(outDir: string): Promise<string[]> {
  const uiDir = dirname(fileURLToPath(import.meta.resolve('@travel/ui/package.json')));
  const files = await glob('licenses/*/LICENSE.md', { cwd: uiDir });
  await mkdir(join(outDir, 'licenses'), { recursive: true });
  const names: string[] = [];
  for (const file of files) {
    const name = file.split('/')[1] ?? '';
    await cp(join(uiDir, file), join(outDir, 'licenses', `${name}.txt`));
    names.push(name);
  }
  return names;
}
