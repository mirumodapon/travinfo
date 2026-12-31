import { z } from 'zod';

const url = z.url({ protocol: /^https?$/, error: '要是 http 或 https 開頭的網址' });

const linkSchema = z.preprocess(
  (link) => (typeof link === 'string' ? { url: link } : link),
  z.strictObject({ label: z.string().trim().min(1, '不能是空的').optional(), url }),
);

const linksSchema = z.preprocess((links) => (links === undefined || Array.isArray(links) ? links : [links]), z.array(linkSchema).default([]));

export const placeSchema = z
  .strictObject({
    name: z.string().trim().min(1, '不能是空的'),
    parent: z.string().trim().min(1).optional(),
    aliases: z.array(z.string().trim().min(1)).default([]),
    license: z.string().trim().min(1, '不能是空的').optional(),
    link: linksSchema,
    coordinates: z
      .strictObject({
        lat: z.number().min(-90).max(90),
        lng: z.number().min(-180).max(180),
      })
      .optional(),
  })
  .transform(({ link, ...place }) => ({ ...place, links: link }));

export type PlaceLink = z.infer<typeof linkSchema>;

export type PlaceFields = z.infer<typeof placeSchema>;

export type Place = PlaceFields & { readonly id: string; readonly html: string };
