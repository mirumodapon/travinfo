import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, mergeConfig, type Manifest } from 'vite';
import type { ResolvedTravelConfig } from '@travinfo/core';
import { loadSiteData } from '@travinfo/core/node';
import { copyBookletAssets, copyPlaceAssets } from './assets.js';
import { bannerSources, writeBanners } from './banners.js';
import { renderDocument, type DocumentHead } from './document.js';
import { copyLicenses } from './licenses.js';
import { writeTripPwas } from './pwa.js';
import { entryClient, entryServer } from './paths.js';
import { readBuildInfo, versionFile } from './version.js';
import { createViteConfig } from './vite-config.js';

interface ServerEntry {
  readonly themeBootScript: string;
  render(url: URL): string;
  head(path: string): DocumentHead;
  paths(): string[];
}

const PRERENDER_ORIGIN = 'http://prerender.local';

export async function buildSite(root: string, config: ResolvedTravelConfig): Promise<void> {
  const data = await loadSiteData(root, config.base);
  const outDir = join(root, 'dist');
  const serverDir = join(root, '.travinfo', 'server');
  const buildInfo = await readBuildInfo(root);
  const base = createViteConfig(root, config, buildInfo);

  await build(
    mergeConfig(base, {
      build: { outDir, emptyOutDir: true, manifest: true, rollupOptions: { input: entryClient } },
    }),
  );
  await build(
    mergeConfig(base, {
      build: { outDir: serverDir, emptyOutDir: true, ssr: entryServer, rollupOptions: { output: { entryFileNames: 'entry-server.js' } } },
    }),
  );

  const manifest = JSON.parse(await readFile(join(outDir, '.vite', 'manifest.json'), 'utf8')) as Manifest;
  const assets = clientAssets(manifest, relative(root, entryClient).split('\\').join('/'), config.base);
  const server = (await import(pathToFileURL(join(serverDir, 'entry-server.js')).href)) as ServerEntry;

  const pages = server.paths().map((path) => ({ path, file: join(outDir, decodeURIComponent(path.slice(config.base.length)), 'index.html') }));
  pages.push({ path: `${config.base}404/`, file: join(outDir, '404.html') });

  for (const page of pages) {
    const appHtml = server.render(new URL(page.path, PRERENDER_ORIGIN));
    await mkdir(dirname(page.file), { recursive: true });
    await writeFile(page.file, renderDocument({ config, head: server.head(page.path), appHtml, ...assets, bootScript: server.themeBootScript }));
  }

  await copyBookletAssets(root, outDir, data.booklets, bannerSources(data.booklets));
  await copyPlaceAssets(root, outDir);
  await writeBanners(root, outDir, data.booklets);
  await writeTripPwas(root, outDir, config, data, assets);
  const trips = data.booklets.filter((booklet) => booklet.type === 'trip');

  await copyLicenses(root, outDir);
  await writeFile(join(outDir, 'version.json'), versionFile(buildInfo));
  await writeFile(join(outDir, '.nojekyll'), '');
  await rm(join(outDir, '.vite'), { recursive: true, force: true });
  await rm(join(root, '.travinfo'), { recursive: true, force: true });
  console.log(`已預渲染 ${pages.length} 頁，並為 ${trips.length} 個旅程產生 PWA，輸出到 ${relative(root, outDir) || '.'}/`);
}

function clientAssets(manifest: Manifest, entryKey: string, base: string): { styles: string[]; scripts: string[] } {
  const entry = manifest[entryKey] ?? Object.values(manifest).find((chunk) => chunk.isEntry);
  if (!entry) throw new Error('Vite manifest has no entry chunk');

  const styles = new Set<string>();
  const visit = (key: string, seen: Set<string>) => {
    if (seen.has(key)) return;
    seen.add(key);
    const chunk = manifest[key];
    if (!chunk) return;
    chunk.css?.forEach((file) => styles.add(base + file));
    chunk.imports?.forEach((imported) => visit(imported, seen));
  };
  entry.css?.forEach((file) => styles.add(base + file));
  entry.imports?.forEach((imported) => visit(imported, new Set()));

  return { styles: [...styles], scripts: [base + entry.file] };
}
