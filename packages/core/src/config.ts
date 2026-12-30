import { z } from 'zod';
import { DataError } from './shared/data-error.js';
import { describeIssues } from './shared/zod-issues.js';

const configSchema = z.strictObject({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1).optional(),
  lang: z.string().default('zh-Hant-TW'),
  base: z
    .string()
    .regex(/^\/(?:[^/]+\/)*$/, 'base 要以 / 開頭並以 / 結尾，例如 / 或 /travel/')
    .default('/'),
});

export type TravelConfig = z.input<typeof configSchema>;
export type ResolvedTravelConfig = z.output<typeof configSchema>;

export function defineTravelConfig(config: TravelConfig): TravelConfig {
  return config;
}

export function resolveTravelConfig(config: unknown, file = 'travinfo.config.ts'): ResolvedTravelConfig {
  const result = configSchema.safeParse(config);
  if (!result.success) throw new DataError(describeIssues(result.error).map((message) => ({ file, message })));
  return result.data;
}
