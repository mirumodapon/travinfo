import { z } from 'zod';

export const placeSchema = z.strictObject({
  name: z.string().trim().min(1, '不能是空的'),
  parent: z.string().trim().min(1).optional(),
  aliases: z.array(z.string().trim().min(1)).default([]),
  license: z.string().trim().min(1, '不能是空的').optional(),
  link: z.url({ protocol: /^https?$/, error: '要是 http 或 https 開頭的網址' }).optional(),
  coordinates: z
    .strictObject({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export type PlaceFields = z.infer<typeof placeSchema>;

export type Place = PlaceFields & { readonly id: string; readonly html: string };
