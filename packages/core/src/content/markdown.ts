import MarkdownIt from 'markdown-it';
import { posix } from 'node:path';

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
