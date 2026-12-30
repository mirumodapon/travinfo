import { readFile } from 'node:fs/promises';
import { relative, sep } from 'node:path';

export function displayPath(rootDir: string, file: string): string {
  return relative(rootDir, file).split(sep).join('/');
}

export async function readText(file: string): Promise<string> {
  return readFile(file, 'utf8');
}
