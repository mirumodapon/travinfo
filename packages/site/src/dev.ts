import { createServer, mergeConfig, preview } from 'vite';
import type { ResolvedTravelConfig } from '@travinfo/core';
import { renderDocument, type DocumentHead } from './document.js';
import { entryClient, entryServer } from './paths.js';
import { createViteConfig } from './vite-config.js';

interface ServerEntry {
  readonly themeBootScript: string;
  render(url: URL): string;
  head(path: string): DocumentHead;
}

export interface ServeOptions {
  readonly port?: number | undefined;
  readonly host: boolean;
}

export async function startDevServer(root: string, config: ResolvedTravelConfig, options: ServeOptions): Promise<void> {
  const server = await createServer(
    mergeConfig(createViteConfig(root, config), { server: { port: options.port, host: options.host } }),
  );

  server.middlewares.use(async (req, res, next) => {
    if (req.method !== 'GET' || !req.headers.accept?.includes('text/html') || !req.originalUrl) return next();
    const url = new URL(req.originalUrl, 'http://localhost');

    if (!url.pathname.endsWith('/') && !/\.[a-z0-9]+$/i.test(url.pathname)) {
      res.statusCode = 301;
      res.setHeader('Location', `${url.pathname}/${url.search}`);
      return res.end();
    }

    try {
      const entry = (await server.ssrLoadModule(entryServer)) as ServerEntry;
      const appHtml = entry.render(url);
      const html = renderDocument({ config, head: entry.head(url.pathname), appHtml, styles: [], scripts: [`/@fs${entryClient}`], bootScript: entry.themeBootScript });
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(await server.transformIndexHtml(url.pathname, html));
    } catch (error) {
      server.ssrFixStacktrace(error as Error);
      next(error);
    }
  });

  await server.listen();
  server.printUrls();
}

export async function startPreviewServer(root: string, config: ResolvedTravelConfig, options: ServeOptions): Promise<void> {
  const server = await preview(
    mergeConfig(createViteConfig(root, config), { appType: 'mpa', preview: { port: options.port, host: options.host } }),
  );
  server.printUrls();
}
