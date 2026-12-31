import MarkdownIt from 'markdown-it';
import { access } from 'node:fs/promises';
import { posix } from 'node:path';
import type { Token } from 'markdown-it';
import { uniqueSlugs } from '../shared/anchor.js';

export interface MarkdownContext {
  readonly assetBase: string;
  readonly fileDir: string;
}

const ABSOLUTE = /^(?:[a-z][a-z0-9+.-]*:|\/|#)/i;

export function renderMarkdown(source: string, context: MarkdownContext): string {
  const md = new MarkdownIt({ html: false, linkify: true, breaks: true });
  const defaultImage = md.renderer.rules.image;

  md.renderer.rules.image = (tokens, index, options, env, self) => {
    const token = tokens[index];
    const src = token?.attrGet('src')?.toString();
    if (token && src && !ABSOLUTE.test(src)) {
      token.attrSet('src', context.assetBase + posix.normalize(posix.join(context.fileDir, src)));
      token.attrSet('loading', 'lazy');
    }
    return defaultImage ? defaultImage(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
  };

  md.core.ruler.push('heading_ids', (state) => {
    const headings = headingTokens(state.tokens);
    uniqueSlugs(headings.map((heading) => heading.text)).forEach((id, index) => headings[index]?.open.attrSet('id', id));
  });

  md.renderer.rules.link_open = (tokens, index, options, _env, self) => {
    const href = tokens[index]?.attrGet('href')?.toString();
    if (href && /^https?:/i.test(href)) {
      tokens[index]?.attrSet('target', '_blank');
      tokens[index]?.attrSet('rel', 'noopener');
      tokens[index]?.attrJoin('class', 'external');
    }
    return self.renderToken(tokens, index, options);
  };

  return md.render(source).trim();
}

function headingTokens(tokens: readonly Token[]): { open: Token; text: string }[] {
  return tokens.flatMap((token, index) => {
    const inline = tokens[index + 1];
    return token.type === 'heading_open' && inline ? [{ open: token, text: inline.content }] : [];
  });
}

export function headingAnchors(source: string): string[] {
  const md = new MarkdownIt({ html: false });
  return uniqueSlugs(headingTokens(md.parse(source, {})).map((heading) => heading.text));
}

export function localReferences(source: string): string[] {
  const md = new MarkdownIt({ html: false, linkify: true, breaks: true });
  const found = new Set<string>();
  for (const token of md.parse(source, {})) {
    for (const child of token.children ?? []) {
      const raw = child.type === 'image' ? child.attrGet('src') : child.type === 'link_open' ? child.attrGet('href') : null;
      const target = raw === null ? undefined : String(raw);
      if (target && !ABSOLUTE.test(target)) found.add(decodeReference(target.split(/[?#]/)[0] ?? ''));
    }
  }
  found.delete('');
  return [...found];
}

function decodeReference(target: string): string {
  try {
    return decodeURI(target);
  } catch {
    return target;
  }
}

export async function missingReferences(source: string, dir: string, folderRoot: string): Promise<string[]> {
  const missing: string[] = [];
  for (const reference of localReferences(source)) {
    const target = posix.normalize(posix.join(dir.split('\\').join('/'), reference));
    const root = folderRoot.split('\\').join('/');
    if (!target.startsWith(`${root}/`)) {
      missing.push(`${reference}（不能指到資料夾外面）`);
      continue;
    }
    try {
      await access(target);
    } catch {
      missing.push(reference);
    }
  }
  return missing;
}
