#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { DataError } from '@travel/core/node';
import { buildSite } from './build.js';
import { startDevServer, startPreviewServer } from './dev.js';
import { loadConfig } from './load-config.js';

const COMMANDS = {
  dev: startDevServer,
  build: buildSite,
  preview: startPreviewServer,
} as const;

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: { port: { type: 'string' }, host: { type: 'boolean' } },
});
const name = positionals[0];
const command = name !== undefined && Object.hasOwn(COMMANDS, name) ? COMMANDS[name as keyof typeof COMMANDS] : undefined;

if (!command) {
  console.error('用法：travel-site <dev|build|preview> [--port <number>] [--host]');
  process.exit(1);
}

try {
  const root = process.cwd();
  const port = values.port === undefined ? undefined : Number(values.port);
  await command(root, await loadConfig(root), { port, host: values.host ?? false });
} catch (error) {
  console.error(error instanceof DataError ? error.message : error);
  process.exit(1);
}
