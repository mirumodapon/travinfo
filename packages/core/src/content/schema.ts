import { z } from 'zod';
import { isClockTime } from '../shared/time.js';

const clock = z.string().refine(isClockTime, '時間格式要是 HH:mm，例如 09:30（請加引號："09:30"）');

export const STOP_KINDS = [
  'flight',
  'train',
  'bus',
  'car',
  'walk',
  'ferry',
  'food',
  'cafe',
  'sight',
  'shopping',
  'hotel',
  'activity',
] as const;

export type StopKind = (typeof STOP_KINDS)[number];

export const stopSchema = z
  .strictObject({
    time: clock,
    end: clock.optional(),
    place: z.string().trim().min(1).optional(),
    title: z.string().trim().min(1).optional(),
    kind: z.enum(STOP_KINDS, `要是 ${STOP_KINDS.join('、')} 其中之一`).optional(),
    note: z.string().trim().min(1).optional(),
    move: z.string().trim().min(1).optional(),
  })
  .refine((stop) => stop.place !== undefined || stop.title !== undefined, {
    path: ['place'],
    message: '每一站要有 place 或 title',
  })
  .refine((stop) => stop.end === undefined || !isClockTime(stop.time) || !isClockTime(stop.end) || stop.end > stop.time, {
    path: ['end'],
    message: 'end 要晚於 time',
  });

export const dayFieldsSchema = z.strictObject({
  title: z.string().trim().min(1).optional(),
  stops: z.array(stopSchema).default([]),
});

export const memoFieldsSchema = z.strictObject({
  title: z.string().trim().min(1, '不能是空的'),
});

export type Stop = z.infer<typeof stopSchema>;

export interface Day {
  readonly number: number;
  readonly title?: string | undefined;
  readonly stops: readonly Stop[];
  readonly html: string;
}

export interface Memo {
  readonly slug: string;
  readonly title: string;
  readonly html: string;
}

export interface TodoItem {
  readonly key: string;
  readonly text: string;
  readonly done: boolean;
}

export interface TodoGroup {
  readonly title?: string | undefined;
  readonly items: readonly TodoItem[];
}

export interface TripDetail {
  readonly days: readonly Day[];
  readonly memos: readonly Memo[];
  readonly todos: readonly TodoGroup[];
}

export interface PlanDetail {
  readonly days: readonly Day[];
}
