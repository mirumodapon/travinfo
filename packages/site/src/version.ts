import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

export interface BuildInfo {
  readonly builtAt: string;
  readonly commit?: string;
}

const run = promisify(execFile);

export async function readBuildInfo(root: string, now: Date = new Date()): Promise<BuildInfo> {
  const commit = await gitCommit(root);
  return { builtAt: now.toISOString(), ...(commit ? { commit } : {}) };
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
