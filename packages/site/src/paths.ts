import { fileURLToPath } from 'node:url';

export const entryClient = fileURLToPath(new URL('../src/entry-client.tsx', import.meta.url));
export const entryServer = fileURLToPath(new URL('../src/entry-server.tsx', import.meta.url));
