import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import type { z } from 'zod';
import type { PlaceIndex } from '../place/place-index.js';
import type { DataProblem } from '../shared/data-error.js';
import { readText } from '../shared/files.js';
import { parseFrontmatter } from '../shared/frontmatter.js';
import { describeIssues } from '../shared/zod-issues.js';
import { planFieldsSchema, SLUG_PATTERN, tripFieldsSchema, type Booklet, type BookletType } from './schema.js';

export interface LoadedBooklets {
  readonly booklets: Booklet[];
  readonly problems: DataProblem[];
}

interface Kind {
  readonly type: BookletType;
  readonly folder: string;
  readonly schema: z.ZodType;
  readonly misplacedKey: string;
  readonly misplacedHint: string;
}

const KINDS: readonly Kind[] = [
  {
    type: 'trip',
    folder: 'travels',
    schema: tripFieldsSchema,
    misplacedKey: 'days',
    misplacedHint: '旅程的天數由日期推算，不要寫 days；如果這是行程規劃，請移到 booklets/',
  },
  {
    type: 'plan',
    folder: 'booklets',
    schema: planFieldsSchema,
    misplacedKey: 'startDate',
    misplacedHint: '行程規劃沒有日期，只寫 days；如果這是真的旅程，請移到 travels/',
  },
];

export async function loadBooklets(rootDir: string, places: PlaceIndex): Promise<LoadedBooklets> {
  const booklets: Booklet[] = [];
  const problems: DataProblem[] = [];

  for (const kind of KINDS) {
    const folder = join(rootDir, kind.folder);
    const { folders, strayFiles } = await listEntries(folder);
    for (const name of strayFiles) {
      problems.push({ file: `${kind.folder}/${name}`, message: `${kind.folder}/ 底下每一份都要是資料夾，例如 ${kind.folder}/<名稱>/index.md` });
    }
    for (const slug of folders) {
      const file = `${kind.folder}/${slug}/index.md`;

      if (!SLUG_PATTERN.test(slug)) {
        problems.push({
          file: `${kind.folder}/${slug}`,
          message: '資料夾名稱會變成網址，只能用小寫英文、數字和 -，例如 2026-kyoto-autumn',
        });
        continue;
      }

      let source: string;
      try {
        source = await readText(join(folder, slug, 'index.md'));
      } catch {
        problems.push({ file, message: '找不到 index.md，每個資料夾都要有一個' });
        continue;
      }

      let data: unknown;
      try {
        data = parseFrontmatter(source).data;
      } catch (error) {
        problems.push({ file, message: (error as Error).message });
        continue;
      }

      const result = kind.schema.safeParse(data);
      if (!result.success) {
        problems.push(...describeIssues(result.error).map((message) => ({ file, message })));
        if (hasKey(data, kind.misplacedKey)) problems.push({ file, message: kind.misplacedHint });
      }

      const unknownPlaces = destinationIds(data).filter((id) => !places.get(id));
      for (const id of unknownPlaces) {
        problems.push({ file, message: `destinations：找不到地點 ${id}，請確認 places/ 裡有 ${id}.md` });
      }

      const banner = result.success ? (result.data as { banner?: string }).banner : undefined;
      const missingBanner = banner !== undefined && !(await isFile(join(folder, slug, banner)));
      if (missingBanner) {
        problems.push({ file, message: `banner：找不到 ${kind.folder}/${slug}/${banner}，圖片要放在這份小書的資料夾裡` });
      }

      if (result.success && unknownPlaces.length === 0 && !missingBanner) {
        booklets.push({ ...(result.data as object), type: kind.type, slug } as Booklet);
      }
    }
  }

  return { booklets, problems };
}

async function listEntries(dir: string): Promise<{ folders: string[]; strayFiles: string[] }> {
  let entries: string[];
  try {
    entries = await readdir(dir);
  } catch {
    return { folders: [], strayFiles: [] };
  }
  const folders: string[] = [];
  const strayFiles: string[] = [];
  for (const entry of entries.sort()) {
    if (entry.startsWith('.')) continue;
    if ((await stat(join(dir, entry))).isDirectory()) folders.push(entry);
    else strayFiles.push(entry);
  }
  return { folders, strayFiles };
}

function destinationIds(data: unknown): string[] {
  if (typeof data !== 'object' || data === null || !('destinations' in data)) return [];
  const { destinations } = data;
  return Array.isArray(destinations) ? destinations.filter((id): id is string => typeof id === 'string') : [];
}

function hasKey(data: unknown, key: string): boolean {
  return typeof data === 'object' && data !== null && key in data;
}

async function isFile(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}
