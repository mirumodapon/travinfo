import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { glob } from 'tinyglobby';
import { generateSW } from 'workbox-build';
import type { ResolvedTravelConfig, Trip } from '@travinfo/core';
import { bookletFolder, type SiteData } from '@travinfo/core/node';
import { parseFontSlices, slicesFor } from './fonts.js';

const BACKGROUND = '#faf4ed';
const THEME = '#286983';
const ICON_SIZES = [180, 192, 512] as const;
const PRINTABLE_ASCII = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index)).join('');

const DEFAULT_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="${BACKGROUND}"/>
<rect x="136" y="96" width="240" height="320" rx="24" fill="#fffaf3" stroke="${THEME}" stroke-width="20"/>
<rect x="136" y="96" width="72" height="320" rx="20" fill="${THEME}"/>
<path d="M248 184h88M248 232h88M248 280h56" stroke="#575279" stroke-width="16" stroke-linecap="round"/>
<circle cx="336" cy="352" r="22" fill="#ea9d34"/>
</svg>`;

export interface TripPwa {
  readonly manifest: string;
  readonly appleIcon: string;
}

export function tripPwaLinks(config: ResolvedTravelConfig, trip: Trip): TripPwa {
  const scope = `${config.base}${bookletFolder(trip)}/`;
  return { manifest: `${scope}manifest.webmanifest`, appleIcon: `${scope}icons/icon-180.png` };
}

export async function writeTripPwas(
  root: string,
  outDir: string,
  config: ResolvedTravelConfig,
  data: SiteData,
  assets: { readonly styles: readonly string[]; readonly scripts: readonly string[] },
): Promise<void> {
  const css = (await Promise.all(assets.styles.map((href) => readFile(fileFor(outDir, config, href), 'utf8')))).join('\n');
  const uiText = await readUiText();
  const slices = parseFontSlices(css);
  const allFonts = new Set(slices.flatMap((slice) => slice.files.map((file) => toGlob(config, file))));

  const trips = data.booklets.filter((booklet): booklet is Trip => booklet.type === 'trip');
  for (const trip of trips) {
    const folder = bookletFolder(trip);
    const scope = `${config.base}${folder}/`;
    await writeIcons(root, join(outDir, folder, 'icons'), folder);
    await writeFile(join(outDir, folder, 'manifest.webmanifest'), `${JSON.stringify(manifestFor(config, trip, scope), null, 2)}\n`);

    const pageText = await readPages(outDir, folder);
    const tripText = JSON.stringify({ trip, detail: data.details.trips[trip.slug], places: data.places.map((place) => place.name) });
    const placeImages = placeAssetsIn(pageText, config.base);
    const fonts = slicesFor(slices, PRINTABLE_ASCII + uiText + pageText + tripText).flatMap((slice) => slice.files.map((file) => toGlob(config, file)));

    await generateSW({
      swDest: join(outDir, folder, 'sw.js'),
      globDirectory: outDir,
      globPatterns: [
        `${folder}/**/*.{html,webmanifest,png,jpg,jpeg,webp,gif,svg,avif}`,
        ...[...assets.styles, ...assets.scripts].map((href) => toGlob(config, href)),
        ...placeImages,
        ...fonts,
      ],
      globIgnores: [...allFonts].filter((file) => !fonts.includes(file)),
      modifyURLPrefix: { '': config.base },
      ignoreURLParametersMatching: [/^utm_/, /^fbclid$/, /^id$/],
      cleanupOutdatedCaches: true,
      clientsClaim: true,
      skipWaiting: true,
      cacheId: `travel-${trip.slug}`,
      sourcemap: false,
      runtimeCaching: [
        {
          urlPattern: new RegExp(`${escapeRegExp(config.base)}assets/.+\\.woff2?$`),
          handler: 'CacheFirst',
          options: { cacheName: `travel-${trip.slug}-fonts`, expiration: { maxEntries: 300 } },
        },
      ],
    });
  }
}

function manifestFor(config: ResolvedTravelConfig, trip: Trip, scope: string) {
  return {
    id: scope,
    name: trip.title,
    short_name: trip.title,
    description: trip.summary ?? config.title,
    lang: config.lang,
    start_url: scope,
    scope,
    display: 'standalone',
    background_color: BACKGROUND,
    theme_color: BACKGROUND,
    icons: [
      { src: `${scope}icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { src: `${scope}icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
      { src: `${scope}icons/icon-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}

async function writeIcons(root: string, iconDir: string, folder: string): Promise<void> {
  const custom = join(root, folder, 'icon.png');
  const source = (await exists(custom)) ? await readFile(custom) : Buffer.from(DEFAULT_ICON);
  await mkdir(iconDir, { recursive: true });
  for (const size of ICON_SIZES) {
    await sharp(source).resize(size, size, { fit: 'cover' }).flatten({ background: BACKGROUND }).png().toFile(join(iconDir, `icon-${size}.png`));
  }
  const inner = Math.round(512 * 0.8);
  const padded = await sharp(source).resize(inner, inner, { fit: 'cover' }).png().toBuffer();
  await sharp({ create: { width: 512, height: 512, channels: 4, background: BACKGROUND } })
    .composite([{ input: padded, gravity: 'center' }])
    .png()
    .toFile(join(iconDir, 'icon-maskable-512.png'));
}

async function readUiText(): Promise<string> {
  const uiDir = dirname(fileURLToPath(import.meta.resolve('@travinfo/ui')));
  const files = await glob('**/*.js', { cwd: uiDir });
  return (await Promise.all(files.map((file) => readFile(join(uiDir, file), 'utf8')))).join('\n');
}

async function readPages(outDir: string, folder: string): Promise<string> {
  const files = await glob(`${folder}/**/index.html`, { cwd: outDir });
  const pages = await Promise.all(files.map((file) => readFile(join(outDir, file), 'utf8')));
  return pages.join('\n');
}

function fileFor(outDir: string, config: ResolvedTravelConfig, href: string): string {
  return join(outDir, href.slice(config.base.length));
}

function toGlob(config: ResolvedTravelConfig, href: string): string {
  return href.startsWith(config.base) ? href.slice(config.base.length) : href.replace(/^\//, '');
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
}

async function exists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

function placeAssetsIn(html: string, base: string): string[] {
  const prefix = `${base}places/`;
  const found = new Set<string>();
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const url = match[1] ?? '';
    if (url.startsWith(prefix)) found.add(decodeURI(url.slice(base.length)));
  }
  return [...found];
}
