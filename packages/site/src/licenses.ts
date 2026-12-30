import { cp, mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { glob } from 'tinyglobby';

const LICENSE_PATH = /^licenses\/([a-z0-9-]+)\.txt$/;

function uiDir(): string {
  return dirname(fileURLToPath(import.meta.resolve('@travinfo/ui/package.json')));
}

export async function copyLicenses(outDir: string): Promise<string[]> {
  const dir = uiDir();
  const files = await glob('licenses/*/LICENSE.md', { cwd: dir });
  await mkdir(join(outDir, 'licenses'), { recursive: true });
  const names: string[] = [];
  for (const file of files) {
    const name = file.split('/')[1] ?? '';
    await cp(join(dir, file), join(outDir, 'licenses', `${name}.txt`));
    names.push(name);
  }
  return names;
}

export async function readLicense(path: string): Promise<string | undefined> {
  const name = LICENSE_PATH.exec(path)?.[1];
  if (!name) return undefined;
  try {
    return await readFile(join(uiDir(), 'licenses', name, 'LICENSE.md'), 'utf8');
  } catch {
    return undefined;
  }
}
