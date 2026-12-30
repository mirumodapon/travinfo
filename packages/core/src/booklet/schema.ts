import { z } from 'zod';
import { isIsoDate, isTimeZone } from '../shared/dates.js';

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isoDate = z.string().refine(isIsoDate, '日期格式要是 YYYY-MM-DD，而且是存在的日期');

const shared = {
  title: z.string().trim().min(1, '不能是空的'),
  destinations: z.array(z.string().trim().min(1)).default([]),
  tags: z.array(z.string().trim().min(1)).default([]),
  summary: z.string().trim().min(1).optional(),
  license: z.string().trim().min(1, '不能是空的').optional(),
  banner: z
    .string()
    .trim()
    .refine((path) => !path.startsWith('/') && !path.split(/[\\/]/).includes('..'), '要是資料夾裡的相對路徑，例如 banner.jpg')
    .refine((path) => /\.(jpe?g|png|webp|avif)$/i.test(path), '要是 jpg、png、webp 或 avif 圖片')
    .optional(),
};

export const tripFieldsSchema = z
  .strictObject({
    ...shared,
    startDate: isoDate,
    endDate: isoDate,
    timezone: z.string().refine(isTimeZone, '不是 IANA 時區，例如 Asia/Tokyo'),
  })
  .refine((trip) => !isIsoDate(trip.startDate) || !isIsoDate(trip.endDate) || trip.endDate >= trip.startDate, {
    path: ['endDate'],
    message: 'endDate 不能早於 startDate',
  });

export const planFieldsSchema = z.strictObject({
  ...shared,
  days: z.int('要是正整數').positive('要是正整數'),
});

export type TripFields = z.infer<typeof tripFieldsSchema>;
export type PlanFields = z.infer<typeof planFieldsSchema>;

export type Trip = TripFields & { readonly type: 'trip'; readonly slug: string };
export type Plan = PlanFields & { readonly type: 'plan'; readonly slug: string };
export type Booklet = Trip | Plan;
export type BookletType = Booklet['type'];
