import type { ResolvedTravelConfig } from '@travel/core';

export interface DocumentParts {
  readonly config: ResolvedTravelConfig;
  readonly title: string;
  readonly appHtml: string;
  readonly styles: readonly string[];
  readonly scripts: readonly string[];
  readonly bootScript: string;
}

const FAVICON = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="6" y="3" width="20" height="26" rx="3" fill="#faf4ed" stroke="#286983" stroke-width="2"/><rect x="6" y="3" width="6" height="26" rx="2" fill="#286983"/></svg>',
)}`;

export function renderDocument({ config, title, appHtml, styles, scripts, bootScript }: DocumentParts): string {
  const head = [
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />',
    '<meta name="theme-color" content="#faf4ed" media="(prefers-color-scheme: light)" />',
    '<meta name="theme-color" content="#191724" media="(prefers-color-scheme: dark)" />',
    `<script>${bootScript}</script>`,
    `<title>${escapeHtml(title)}</title>`,
    `<link rel="icon" href="${FAVICON}" />`,
    ...(config.description ? [`<meta name="description" content="${escapeHtml(config.description)}" />`] : []),
    ...styles.map((href) => `<link rel="stylesheet" href="${escapeHtml(href)}" />`),
    ...scripts.map((src) => `<script type="module" src="${escapeHtml(src)}"></script>`),
  ];

  return `<!doctype html>
<html lang="${escapeHtml(config.lang)}" class="ios">
  <head>
    ${head.join('\n    ')}
  </head>
  <body>
    <div id="app">${appHtml}</div>
  </body>
</html>
`;
}

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}
