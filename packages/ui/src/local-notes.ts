export interface UserMemo {
  readonly id: string;
  readonly title: string;
  readonly body: string;
  readonly updatedAt: string;
}

export interface UserTodo {
  readonly id: string;
  readonly text: string;
}

export const userMemosKey = (slug: string) => `travel:${slug}:memos`;
export const userTodosKey = (slug: string) => `travel:${slug}:todos:custom`;
export const userTodoCheckKey = (id: string) => `custom:${id}`;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const isText = (value: unknown): value is string => typeof value === 'string';

export function parseUserMemos(raw: string | null): UserMemo[] {
  return parseList(raw).flatMap((entry) =>
    isText(entry['id']) && isText(entry['title']) && isText(entry['body']) && isText(entry['updatedAt'])
      ? [{ id: entry['id'], title: entry['title'], body: entry['body'], updatedAt: entry['updatedAt'] }]
      : [],
  );
}

export function parseUserTodos(raw: string | null): UserTodo[] {
  return parseList(raw).flatMap((entry) =>
    isText(entry['id']) && isText(entry['text']) ? [{ id: entry['id'], text: entry['text'] }] : [],
  );
}

function parseList(raw: string | null): Record<string, unknown>[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isRecord) : [];
  } catch {
    return [];
  }
}

export function newId(now: Date = new Date()): string {
  return `${now.getTime().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function memoTitle(title: string, body: string, untitled: string): string {
  const trimmed = title.trim();
  if (trimmed) return trimmed;
  const firstLine = body.trim().split('\n')[0]?.trim() ?? '';
  return firstLine.length > 20 ? `${firstLine.slice(0, 20)}…` : firstLine || untitled;
}
