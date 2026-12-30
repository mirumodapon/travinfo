import { parse } from 'yaml';

export interface Frontmatter {
  readonly data: unknown;
  readonly body: string;
}

const FENCE = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

export function parseFrontmatter(source: string): Frontmatter {
  const text = source.replace(/^\uFEFF/, '');
  const match = FENCE.exec(text);
  if (!match) {
    throw new Error('檔案開頭缺少以 --- 包住的 frontmatter');
  }
  return {
    data: parse(match[1] ?? '') ?? {},
    body: text.slice(match[0].length),
  };
}
