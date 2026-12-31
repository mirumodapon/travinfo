import { describe, expect, it } from 'vitest';
import { groupMemos } from './memo-groups.js';

const memo = (slug: string, catalog?: string) => ({ slug, title: slug, html: '', ...(catalog ? { catalog } : {}) });

describe('groupMemos', () => {
  it('puts memos without a catalog first, then catalogs in order of first appearance', () => {
    const groups = groupMemos([memo('a', '交通'), memo('b'), memo('c', '住宿'), memo('d', '交通')]);
    expect(groups.map((group) => [group.catalog, group.memos.map((item) => item.slug)])).toEqual([
      [undefined, ['b']],
      ['交通', ['a', 'd']],
      ['住宿', ['c']],
    ]);
  });

  it('returns no groups for no memos', () => {
    expect(groupMemos([])).toEqual([]);
  });
});
