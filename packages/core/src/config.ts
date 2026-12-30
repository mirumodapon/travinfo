import { z } from 'zod';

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

export function resolveTravelConfig(config: unknown): ResolvedTravelConfig {
  return configSchema.parse(config);
}
