import { access, cp, mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { glob } from 'tinyglobby';

const LICENSE_PATH = /^licenses\/([a-z0-9-]+)\.txt$/;

export async function licensesDir(root: string): Promise<string | undefined> {
  let dir = root;
  for (;;) {
    try {
      await access(join(dir, 'pnpm-workspace.yaml'));
      return join(dir, 'licenses');
    } catch {
      const parent = dirname(dir);
      if (parent === dir) return undefined;
      dir = parent;
    }
  }
}

export async function copyLicenses(root: string, outDir: string): Promise<string[]> {
  const dir = await licensesDir(root);
  if (!dir) return [];
  const files = await glob('*/LICENSE.md', { cwd: dir });
  if (files.length === 0) return [];
  await mkdir(join(outDir, 'licenses'), { recursive: true });
  const names: string[] = [];
  for (const file of files) {
    const name = file.split('/')[0] ?? '';
    await cp(join(dir, file), join(outDir, 'licenses', `${name}.txt`));
    names.push(name);
  }
  return names;
}

export async function readLicense(root: string, path: string): Promise<string | undefined> {
  const name = LICENSE_PATH.exec(path)?.[1];
  const dir = await licensesDir(root);
  if (!name || !dir) return undefined;
  try {
    return await readFile(join(dir, name, 'LICENSE.md'), 'utf8');
  } catch {
    return undefined;
  }
}
