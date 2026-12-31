import { basename, dirname, join, relative } from 'node:path';
import { glob } from 'tinyglobby';
import type { DataProblem } from '../shared/data-error.js';
import { displayPath, readText } from '../shared/files.js';
import { parseFrontmatter } from '../shared/frontmatter.js';
import { describeIssues } from '../shared/zod-issues.js';
import { missingReferences, renderMarkdown } from '../content/markdown.js';
import type { PlaceIndex } from './place-index.js';
import { placeSchema, type Place } from './schema.js';

export interface LoadedPlaces {
  readonly places: Place[];
  readonly problems: DataProblem[];
}

export function loadPlaces(rootDir: string, base = '/'): Promise<LoadedPlaces> {
  return loadPlaceFolder(rootDir, 'places', base);
}

export async function loadPlaceFolder(rootDir: string, folder: string, base: string, shared?: PlaceIndex): Promise<LoadedPlaces> {
  const placesDir = join(rootDir, folder);
  const files = await glob('**/*.md', { cwd: placesDir, absolute: true });
  files.sort();

  const problems: DataProblem[] = [];
  const places: Place[] = [];
  const fileById = new Map<string, string>();

  for (const absolute of files) {
    const file = displayPath(rootDir, absolute);
    const id = basename(absolute, '.md');

    const firstFile = fileById.get(id);
    if (firstFile !== undefined) {
      problems.push({ file, message: `地點 id「${id}」和 ${firstFile} 重複；id 取自檔名，請改其中一個檔名` });
      continue;
    }
    if (shared?.get(id)) {
      problems.push({ file, message: `地點 id「${id}」已經在共用的 places/ 裡；id 取自檔名，請改這個檔名，或直接引用共用的地點` });
      continue;
    }
    fileById.set(id, file);

    let data: unknown;
    let body = '';
    try {
      const parsed = parseFrontmatter(await readText(absolute));
      data = parsed.data;
      body = parsed.body;
    } catch (error) {
      problems.push({ file, message: (error as Error).message });
      continue;
    }

    const result = placeSchema.safeParse(data);
    if (!result.success) {
      problems.push(...describeIssues(result.error).map((message) => ({ file, message })));
      continue;
    }
    const boundary = shared ? dirname(placesDir) : placesDir;
    for (const reference of await missingReferences(body, dirname(absolute), boundary)) {
      problems.push({ file, message: `找不到引用的檔案 ${reference}，請確認路徑相對於這個檔案` });
    }
    const subfolder = relative(placesDir, dirname(absolute)).split('\\').join('/');
    const assetBase = `${base}${folder}/${subfolder ? `${subfolder}/` : ''}`;
    places.push({ ...result.data, id, html: renderMarkdown(body, { assetBase, fileDir: '' }) });
  }

  problems.push(...findHierarchyProblems(places, fileById, shared));
  return { places, problems };
}

function findHierarchyProblems(places: readonly Place[], fileById: ReadonlyMap<string, string>, shared: PlaceIndex | undefined): DataProblem[] {
  const byId = new Map(places.map((place) => [place.id, place]));
  const problems: DataProblem[] = [];

  for (const place of places) {
    const file = fileById.get(place.id) ?? place.id;
    if (place.parent === undefined) continue;

    if (!fileById.has(place.parent) && !shared?.get(place.parent)) {
      const where = shared ? '這份小書的 places/ 或共用的 places/ 裡' : ' places/ 裡';
      problems.push({ file, message: `parent：找不到地點 ${place.parent}，請確認${where}有 ${place.parent}.md` });
      continue;
    }

    const chain = [place.id];
    let current: Place | undefined = byId.get(place.parent);
    while (current) {
      chain.push(current.id);
      if (current.id === place.id) {
        const isFirstInCycle = chain.slice(0, -1).every((id) => id >= place.id);
        if (isFirstInCycle) {
          problems.push({ file, message: `parent 形成循環：${chain.join(' → ')}` });
        }
        break;
      }
      if (chain.indexOf(current.id) < chain.length - 1) break;
      current = current.parent === undefined ? undefined : byId.get(current.parent);
    }
  }

  return problems;
}
