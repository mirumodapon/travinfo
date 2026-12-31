import type { Memo } from '@travinfo/core';

export interface MemoGroup {
  readonly catalog?: string | undefined;
  readonly memos: readonly Memo[];
}

export function groupMemos(memos: readonly Memo[]): MemoGroup[] {
  const byCatalog = new Map<string | undefined, Memo[]>([[undefined, []]]);
  for (const memo of memos) {
    const group = byCatalog.get(memo.catalog) ?? [];
    group.push(memo);
    byCatalog.set(memo.catalog, group);
  }
  return [...byCatalog].filter(([, group]) => group.length > 0).map(([catalog, group]) => ({ catalog, memos: group }));
}
