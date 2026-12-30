#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { DataError } from '@travinfo/core/node';
import { buildSite } from './build.js';
import { checkSite } from './check.js';
import { startDevServer, startPreviewServer } from './dev.js';
import { loadConfig } from './load-config.js';

const COMMANDS = {
  dev: startDevServer,
  build: buildSite,
  check: checkSite,
  preview: startPreviewServer,
} as const;

const USAGE = '用法：travinfo <dev|build|preview|check> [--port <number>] [--host] [--base <path>]';

function fail(message?: string): never {
  if (message) console.error(message);
  console.error(USAGE);
  process.exit(1);
}

let parsed: ReturnType<typeof parse>;
try {
  parsed = parse();
} catch (error) {
  const code = (error as { code?: string }).code;
  const option = error instanceof Error ? /'(--?[\w-]+)/.exec(error.message)?.[1] : undefined;
  if (code === 'ERR_PARSE_ARGS_UNKNOWN_OPTION' && option) fail(`不認得的選項 ${option}`);
  if (code === 'ERR_PARSE_ARGS_INVALID_OPTION_VALUE' && option) fail(`${option} 的用法不對`);
  fail(String(error));
}
const { positionals, values } = parsed;
const name = positionals[0];
const command = name !== undefined && Object.hasOwn(COMMANDS, name) ? COMMANDS[name as keyof typeof COMMANDS] : undefined;
if (!command) fail(name === undefined ? undefined : `沒有 ${name} 這個指令`);
if (values.port !== undefined && !/^\d+$/.test(values.port)) fail(`--port 要是數字，收到 ${values.port}`);

function parse() {
  return parseArgs({
    allowPositionals: true,
    options: { port: { type: 'string' }, host: { type: 'boolean' }, base: { type: 'string' } },
  });
}

try {
  const root = process.cwd();
  const port = values.port === undefined ? undefined : Number(values.port);
  await command(root, await loadConfig(root, { base: values.base }), { port, host: values.host ?? false });
} catch (error) {
  console.error(error instanceof DataError ? error.message : error);
  process.exit(1);
}
