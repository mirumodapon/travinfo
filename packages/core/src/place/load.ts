import { basename, dirname, join, relative } from 'node:path';
import { glob } from 'tinyglobby';
import type { DataProblem } from '../shared/data-error.js';
import { displayPath, readText } from '../shared/files.js';
import { parseFrontmatter } from '../shared/frontmatter.js';
import { describeIssues } from '../shared/zod-issues.js';
import { missingReferences, renderMarkdown } from '../content/markdown.js';
import { placeSchema, type Place } from './schema.js';

export interface LoadedPlaces {
  readonly places: Place[];
  readonly problems: DataProblem[];
}

export async function loadPlaces(rootDir: string, base = '/'): Promise<LoadedPlaces> {
  const files = await glob('**/*.md', { cwd: join(rootDir, 'places'), absolute: true });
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
    for (const reference of await missingReferences(body, dirname(absolute), join(rootDir, 'places'))) {
      problems.push({ file, message: `找不到引用的檔案 ${reference}，請確認路徑相對於這個檔案` });
    }
    const folder = relative(join(rootDir, 'places'), dirname(absolute)).split('\\').join('/');
    const assetBase = `${base}places/${folder ? `${folder}/` : ''}`;
    places.push({ ...result.data, id, html: renderMarkdown(body, { assetBase, fileDir: '' }) });
  }

  problems.push(...findHierarchyProblems(places, fileById));
  return { places, problems };
}

function findHierarchyProblems(places: readonly Place[], fileById: ReadonlyMap<string, string>): DataProblem[] {
  const byId = new Map(places.map((place) => [place.id, place]));
  const problems: DataProblem[] = [];

  for (const place of places) {
    const file = fileById.get(place.id) ?? place.id;
    if (place.parent === undefined) continue;

    if (!fileById.has(place.parent)) {
      problems.push({ file, message: `parent：找不到地點 ${place.parent}，請確認 places/ 裡有 ${place.parent}.md` });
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
