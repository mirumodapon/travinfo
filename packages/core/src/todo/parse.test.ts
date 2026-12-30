import { describe, expect, it } from 'vitest';
import { parseTodos } from './parse.js';

describe('parseTodos', () => {
  it('groups tasks under headings and keeps the checked state', () => {
    const groups = parseTodos(['## 出發前', '- [ ] 換日幣', '- [x] 買 ICOCA', '', '## 當天', '* [X] 帶護照'].join('\n'));

    expect(groups.map((group) => group.title)).toEqual(['出發前', '當天']);
    expect(groups[0]?.items.map((item) => [item.text, item.done])).toEqual([
      ['換日幣', false],
      ['買 ICOCA', true],
    ]);
    expect(groups[1]?.items[0]?.done).toBe(true);
  });

  it('puts tasks before any heading in an untitled group and skips other lines', () => {
    const groups = parseTodos(['- [ ] 訂房', '一般文字', '- 不是任務', '## 空的分組'].join('\n'));

    expect(groups).toEqual([{ items: [{ key: '訂房', text: '訂房', done: false }] }]);
  });

  it('keys items by group so the same text in two groups stays separate', () => {
    const groups = parseTodos(['## 去程', '- [ ] 確認航班', '## 回程', '- [ ] 確認航班'].join('\n'));
    const keys = groups.flatMap((group) => group.items.map((item) => item.key));
    expect(new Set(keys).size).toBe(2);
  });
});
