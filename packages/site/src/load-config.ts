import { access } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { resolveTravelConfig, type ResolvedTravelConfig } from '@travinfo/core/node';

export const CONFIG_FILE = 'travinfo.config.ts';

export async function loadConfig(root: string): Promise<ResolvedTravelConfig> {
  const file = join(root, CONFIG_FILE);
  try {
    await access(file);
  } catch {
    throw new Error(`找不到 ${CONFIG_FILE}，請在 ${root} 建立，例如 export default defineTravelConfig({ title: '旅遊小書' })`);
  }
  const module = (await import(pathToFileURL(file).href)) as { default?: unknown };
  return resolveTravelConfig(module.default);
}
