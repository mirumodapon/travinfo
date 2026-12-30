import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export interface Fixture {
  readonly root: string;
  write(path: string, content: string): Promise<void>;
  cleanup(): Promise<void>;
}

export async function createFixture(): Promise<Fixture> {
  const root = await mkdtemp(join(tmpdir(), 'travel-core-'));
  return {
    root,
    async write(path, content) {
      const file = join(root, path);
      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, content);
    },
    cleanup: () => rm(root, { recursive: true, force: true }),
  };
}

export const md = (frontmatter: string, body = ''): string => `---\n${frontmatter.trim()}\n---\n${body}`;
