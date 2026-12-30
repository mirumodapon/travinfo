import { z } from 'zod';

export const placeSchema = z.strictObject({
  name: z.string().trim().min(1, '不能是空的'),
  parent: z.string().trim().min(1).optional(),
  aliases: z.array(z.string().trim().min(1)).default([]),
  coordinates: z
    .strictObject({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    .optional(),
});

export type PlaceFields = z.infer<typeof placeSchema>;

export type Place = PlaceFields & { readonly id: string; readonly html: string };
