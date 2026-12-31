import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { promisify } from 'node:util';

export interface BuildInfo {
  readonly version: string;
  readonly builtAt: string;
  readonly commit?: string;
}

const run = promisify(execFile);

export async function readBuildInfo(root: string, now: Date = new Date()): Promise<BuildInfo> {
  const commit = await gitCommit(root);
  return { version: await travinfoVersion(), builtAt: now.toISOString(), ...(commit ? { commit } : {}) };
}

async function travinfoVersion(): Promise<string> {
  const manifest: unknown = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  const version = typeof manifest === 'object' && manifest !== null && 'version' in manifest ? manifest.version : undefined;
  if (typeof version !== 'string') throw new Error('@travinfo/site package.json has no version');
  return version;
}

async function gitCommit(root: string): Promise<string | undefined> {
  try {
    const { stdout } = await run('git', ['rev-parse', '--short', 'HEAD'], { cwd: root });
    const commit = stdout.trim();
    return /^[0-9a-f]{4,40}$/.test(commit) ? commit : undefined;
  } catch {
    return undefined;
  }
}

export function versionFile(info: BuildInfo): string {
  return `${JSON.stringify(info)}\n`;
}
