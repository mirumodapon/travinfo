import { describe, expect, it } from 'vitest';
import { memoTitle, parseUserMemos, parseUserTodos } from './local-notes.js';

describe('parseUserMemos', () => {
  it('keeps well-formed memos and drops the rest', () => {
    const raw = JSON.stringify([
      { id: 'a', title: '租車', body: '預約號碼 123', updatedAt: '2026-12-30T10:00:00.000Z' },
      { id: 'b', title: 7 },
      'text',
    ]);
    expect(parseUserMemos(raw)).toEqual([{ id: 'a', title: '租車', body: '預約號碼 123', updatedAt: '2026-12-30T10:00:00.000Z' }]);
  });

  it('treats missing or broken storage as empty', () => {
    expect(parseUserMemos(null)).toEqual([]);
    expect(parseUserMemos('{not json')).toEqual([]);
    expect(parseUserMemos('{"id":"a"}')).toEqual([]);
  });
});

describe('parseUserTodos', () => {
  it('keeps items with an id and text', () => {
    expect(parseUserTodos(JSON.stringify([{ id: 'x', text: '買防曬' }, { id: 'y' }]))).toEqual([{ id: 'x', text: '買防曬' }]);
  });
});

describe('memoTitle', () => {
  it('uses the title, else the first line of the body, else a placeholder', () => {
    expect(memoTitle('  機票 ', '', '未命名')).toBe('機票');
    expect(memoTitle('', '\n第一行\n第二行', '未命名')).toBe('第一行');
    expect(memoTitle('', '一二三四五六七八九十一二三四五六七八九十多', '未命名')).toBe('一二三四五六七八九十一二三四五六七八九十…');
    expect(memoTitle(' ', ' ', '未命名')).toBe('未命名');
  });
});
