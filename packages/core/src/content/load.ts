import { access, readdir } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { glob } from 'tinyglobby';
import type { Booklet } from '../booklet/schema.js';
import { loadPlaceFolder } from '../place/load.js';
import { createPlaceIndex, type PlaceIndex } from '../place/place-index.js';
import type { Place } from '../place/schema.js';
import type { DataProblem } from '../shared/data-error.js';
import { diffDays } from '../shared/dates.js';
import { readText } from '../shared/files.js';
import { parseFrontmatter } from '../shared/frontmatter.js';
import { describeIssues } from '../shared/zod-issues.js';
import { parseTodos } from '../todo/parse.js';
import { parseMemoRef } from '../shared/anchor.js';
import { headingAnchors, missingReferences, renderMarkdown } from './markdown.js';
import { dayFieldsSchema, memoFieldsSchema, type Day, type Memo, type PlanDetail, type Stop, type TodoGroup, type TripDetail } from './schema.js';

export interface LoadedDetail<T> {
  readonly detail: T;
  readonly problems: DataProblem[];
}

interface Context {
  readonly rootDir: string;
  readonly folder: string;
  readonly base: string;
  readonly assetBase: string;
  places: PlaceIndex;
  readonly problems: DataProblem[];
  memos?: ReadonlyMap<string, readonly string[]>;
}

export function bookletFolder(booklet: Booklet): string {
  return `${booklet.type === 'trip' ? 'travels' : 'booklets'}/${booklet.slug}`;
}

export function totalDays(booklet: Booklet): number {
  return booklet.type === 'trip' ? diffDays(booklet.endDate, booklet.startDate) + 1 : booklet.days;
}

export async function loadTripDetail(rootDir: string, booklet: Booklet, places: PlaceIndex, base: string): Promise<LoadedDetail<TripDetail>> {
  const context = createContext(rootDir, booklet, places, base);
  await reportStrayMarkdown(context, /^(?:index\.md|todos\.md|(?:days|memos)\/[^/]+\.md|places\/.+\.md)$/);
  const ownPlaces = await loadOwnPlaces(context);
  const memos = await loadMemos(context);
  const days = await loadDays(context, totalDays(booklet));
  reportUnreachableMemos(context, memos, days);
  const detail = {
    days,
    places: ownPlaces,
    memos,
    todos: await loadTodos(context),
  };
  return { detail, problems: context.problems };
}

export async function loadPlanDetail(rootDir: string, booklet: Booklet, places: PlaceIndex, base: string): Promise<LoadedDetail<PlanDetail>> {
  const context = createContext(rootDir, booklet, places, base);
  await reportStrayMarkdown(context, /^(?:index\.md|todos\.md|days\/[^/]+\.md|memos\/.*|places\/.+\.md)$/);
  const ownPlaces = await loadOwnPlaces(context);
  for (const unsupported of ['memos', 'todos.md']) {
    if (await exists(join(rootDir, context.folder, unsupported))) {
      context.problems.push({
        file: `${context.folder}/${unsupported}`,
        message: '只有旅程（travels/）有備忘錄與待辦清單，行程規劃請刪除或移到旅程裡',
      });
    }
  }
  return { detail: { days: await loadDays(context, totalDays(booklet)), places: ownPlaces }, problems: context.problems };
}

async function reportStrayMarkdown(context: Context, expected: RegExp): Promise<void> {
  const files = await glob('**/*.md', { cwd: join(context.rootDir, context.folder), dot: false });
  for (const file of files.sort()) {
    if (expected.test(file)) continue;
    context.problems.push({
      file: `${context.folder}/${file}`,
      message: '不認得這個 Markdown 檔的位置：每天的行程放 days/，備忘錄放 memos/，這份小書自己的地點放 places/，小書資訊寫在 index.md，待辦寫在 todos.md',
    });
  }
}

function createContext(rootDir: string, booklet: Booklet, places: PlaceIndex, base: string): Context {
  const folder = bookletFolder(booklet);
  return { rootDir, folder, base, assetBase: `${base}${folder}/`, places, problems: [] };
}

async function loadOwnPlaces(context: Context): Promise<Place[]> {
  const { places, problems } = await loadPlaceFolder(context.rootDir, `${context.folder}/places`, context.base, context.places);
  context.problems.push(...problems);
  context.places = createPlaceIndex([...context.places.all, ...places]);
  return places;
}

async function loadDays(context: Context, total: number): Promise<Day[]> {
  const days: Day[] = [];
  const fileByNumber = new Map<number, string>();

  for (const name of await listMarkdown(join(context.rootDir, context.folder, 'days'))) {
    const file = `${context.folder}/days/${name}`;
    const stem = basename(name, '.md');
    if (!/^\d+$/.test(stem)) {
      context.problems.push({ file, message: '檔名要是第幾天的數字，例如 01.md' });
      continue;
    }
    const number = Number(stem);
    if (number < 1 || number > total) {
      context.problems.push({ file, message: `第 ${number} 天超出範圍，這份小書共 ${total} 天` });
      continue;
    }
    const sameDay = fileByNumber.get(number);
    if (sameDay !== undefined) {
      context.problems.push({ file, message: `和 ${sameDay} 都是第 ${number} 天，請保留一個` });
      continue;
    }
    fileByNumber.set(number, file);

    const parsed = await parse(context, file);
    if (!parsed) continue;
    const result = dayFieldsSchema.safeParse(parsed.data);
    if (!result.success) {
      context.problems.push(...describeIssues(result.error).map((message) => ({ file, message })));
      continue;
    }

    const { stops, title } = result.data;
    let valid = true;
    stops.forEach((stop, index) => {
      const previous = stops[index - 1];
      if (previous && stop.time < previous.time) {
        context.problems.push({
          file,
          message: `stops 要依時間由早到晚排列：第 ${index + 1} 站 ${stop.time} 早於第 ${index} 站 ${previous.time}`,
        });
        valid = false;
      }
    });
    if (!valid) continue;
    reportUnknownInfo(context, file, stops);
    await reportMissing(context, file, parsed.body, 'days');

    days.push({
      number,
      title,
      stops,
      html: renderMarkdown(parsed.body, { assetBase: context.assetBase, fileDir: 'days' }),
    });
  }

  return days.sort((a, b) => a.number - b.number);
}

async function loadMemos(context: Context): Promise<Memo[]> {
  const memos: (Memo & { order: number })[] = [];
  const anchors = new Map<string, readonly string[]>();
  context.memos = anchors;
  for (const name of await listMarkdown(join(context.rootDir, context.folder, 'memos'))) {
    const file = `${context.folder}/memos/${name}`;
    const parsed = await parse(context, file);
    if (!parsed) continue;
    const result = memoFieldsSchema.safeParse(parsed.data);
    if (!result.success) {
      context.problems.push(...describeIssues(result.error).map((message) => ({ file, message })));
      continue;
    }
    await reportMissing(context, file, parsed.body, 'memos');
    anchors.set(basename(name, '.md'), headingAnchors(parsed.body));
    memos.push({
      slug: basename(name, '.md'),
      title: result.data.title,
      ...(result.data.catalog === undefined ? {} : { catalog: result.data.catalog }),
      ...(result.data.refOnly ? { refOnly: true } : {}),
      order: result.data.order ?? Number.POSITIVE_INFINITY,
      html: renderMarkdown(parsed.body, { assetBase: context.assetBase, fileDir: 'memos' }),
    });
  }
  return memos.sort((a, b) => (a.order === b.order ? 0 : a.order - b.order)).map(({ order: _order, ...memo }) => memo);
}

function reportUnreachableMemos(context: Context, memos: readonly Memo[], days: readonly Day[]): void {
  const referenced = new Set(
    days.flatMap((day) => day.stops.flatMap((stop) => (stop.info ?? []).flatMap((info) => (info.memo === undefined ? [] : [parseMemoRef(info.memo).slug])))),
  );
  for (const memo of memos) {
    if (!memo.refOnly || referenced.has(memo.slug)) continue;
    context.problems.push({
      file: `${context.folder}/memos/${memo.slug}.md`,
      message: 'refOnly 的備忘錄不會出現在備忘錄列表，但沒有任何一站的 info 引用它；請引用它，或拿掉 refOnly',
    });
  }
}

function reportUnknownInfo(context: Context, file: string, stops: readonly Stop[]): void {
  stops.forEach((stop, stopIndex) => {
    stop.info?.forEach((info, infoIndex) => {
      const path = `stops.${stopIndex}.info.${infoIndex}`;
      if (info.place !== undefined && !context.places.get(info.place)) {
        context.problems.push({ file, message: `${path}.place：找不到地點 ${info.place}，請確認 places/ 裡有 ${info.place}.md` });
      }
      if (info.memo === undefined) return;
      if (context.memos === undefined) {
        context.problems.push({ file, message: `${path}.memo：只有旅程（travels/）有備忘錄，行程規劃不能引用` });
        return;
      }
      const { slug, anchor } = parseMemoRef(info.memo);
      const anchors = context.memos.get(slug);
      if (anchors === undefined) {
        context.problems.push({ file, message: `${path}.memo：找不到備忘錄 ${slug}，請確認 memos/ 裡有 ${slug}.md` });
      } else if (anchor !== undefined && !anchors.includes(anchor)) {
        const known = anchors.length > 0 ? `，可以用的有：${anchors.join('、')}` : '，這則備忘錄沒有標題';
        context.problems.push({ file, message: `${path}.memo：備忘錄 ${slug} 裡找不到標題「${anchor}」${known}` });
      }
    });
  });
}

async function reportMissing(context: Context, file: string, body: string, subfolder: string): Promise<void> {
  const folderRoot = join(context.rootDir, context.folder);
  for (const reference of await missingReferences(body, join(folderRoot, subfolder), folderRoot)) {
    context.problems.push({ file, message: `找不到引用的檔案 ${reference}，請確認路徑相對於這個檔案` });
  }
}

async function loadTodos(context: Context): Promise<TodoGroup[]> {
  const path = join(context.rootDir, context.folder, 'todos.md');
  if (!(await exists(path))) return [];
  const source = await readText(path);
  return parseTodos(source.trimStart().startsWith('---') ? parseFrontmatter(source).body : source);
}

async function parse(context: Context, file: string): Promise<{ data: unknown; body: string } | undefined> {
  try {
    return parseFrontmatter(await readText(join(context.rootDir, file)));
  } catch (error) {
    context.problems.push({ file, message: (error as Error).message });
    return undefined;
  }
}

async function listMarkdown(dir: string): Promise<string[]> {
  try {
    return (await readdir(dir)).filter((name) => name.endsWith('.md') && !name.startsWith('.')).sort();
  } catch {
    return [];
  }
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}
