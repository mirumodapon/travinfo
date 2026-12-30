import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Booklet, ResolvedTravelConfig } from '@travinfo/core';
import { bookletFolder } from '@travinfo/core/node';
import type { BannerImage } from '@travinfo/ui';

export const BANNER_WIDTHS = [480, 960] as const;
const BANNER_PATTERN = /^(travels|booklets)\/([a-z0-9-]+)\/banner-(\d+)\.webp$/;

const fileName = (width: number) => `banner-${width}.webp`;

export async function bannerImages(
  root: string,
  config: ResolvedTravelConfig,
  booklets: readonly Booklet[],
): Promise<Record<string, BannerImage>> {
  const entries = await Promise.all(
    booklets
      .filter((booklet) => booklet.banner !== undefined)
      .map(async (booklet) => {
        const folder = bookletFolder(booklet);
        const image = sharp(join(root, folder, booklet.banner ?? ''));
        const { width, height } = (await image.metadata()).autoOrient;
        const { dominant } = await image.stats();
        const widths = outputWidths(width);
        const url = (output: number) => `${config.base}${folder}/${fileName(output)}`;
        const largest = widths.at(-1) ?? width;
        const banner: BannerImage = {
          src: url(largest),
          srcSet: widths.map((output) => `${url(output)} ${output}w`).join(', '),
          width: largest,
          height: Math.round((height * largest) / width),
          color: `#${[dominant.r, dominant.g, dominant.b].map((value) => value.toString(16).padStart(2, '0')).join('')}`,
        };
        return [folder, banner] as const;
      }),
  );
  return Object.fromEntries(entries);
}

export async function writeBanners(root: string, outDir: string, booklets: readonly Booklet[]): Promise<void> {
  for (const booklet of booklets) {
    if (booklet.banner === undefined) continue;
    const folder = bookletFolder(booklet);
    const source = join(root, folder, booklet.banner);
    const { width } = (await sharp(source).metadata()).autoOrient;
    await mkdir(join(outDir, folder), { recursive: true });
    for (const output of outputWidths(width)) {
      await writeFile(join(outDir, folder, fileName(output)), await renderBanner(source, output));
    }
  }
}

export function matchBannerRequest(
  path: string,
  root: string,
  booklets: readonly Booklet[],
): { source: string; width: number } | undefined {
  const match = BANNER_PATTERN.exec(path);
  if (!match) return undefined;
  const [, kind, slug, width] = match;
  const booklet = booklets.find((candidate) => bookletFolder(candidate) === `${kind}/${slug}`);
  if (!booklet?.banner) return undefined;
  return { source: join(root, kind ?? '', slug ?? '', booklet.banner), width: Number(width) };
}

export function renderBanner(source: string, width: number): Promise<Buffer> {
  return sharp(source).autoOrient().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
}

export function bannerSources(booklets: readonly Booklet[]): string[] {
  return booklets.flatMap((booklet) => (booklet.banner ? [`${bookletFolder(booklet)}/${booklet.banner}`] : []));
}

function outputWidths(width: number): number[] {
  const fitting = BANNER_WIDTHS.filter((output) => output <= width);
  return fitting.length > 0 ? fitting : [width];
}
