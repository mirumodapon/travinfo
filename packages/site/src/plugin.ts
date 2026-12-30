import { join } from 'node:path';
import { loadSiteData } from '@travel/core/node';
import type { ResolvedTravelConfig } from '@travel/core';
import type { Plugin } from 'vite';

const VIRTUAL_ID = 'virtual:travel-site';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const DATA_FOLDERS = ['travels', 'booklets', 'places'];

export function travelPlugin(root: string, config: ResolvedTravelConfig): Plugin {
  const dataDirs = DATA_FOLDERS.map((folder) => join(root, folder));
  let pwa = false;

  return {
    name: 'travel-site',
    configResolved(resolved) {
      pwa = resolved.command === 'build';
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const data = await loadSiteData(root, config.base);
      const bundle = { config, ...data, builtAt: new Date().toISOString(), pwa };
      return `export default ${JSON.stringify(bundle)};`;
    },
    configureServer(server) {
      server.watcher.add(dataDirs);
      const reload = (file: string) => {
        if (!dataDirs.some((dir) => file.startsWith(dir))) return;
        for (const environment of Object.values(server.environments)) {
          const module = environment.moduleGraph.getModuleById(RESOLVED_ID);
          if (module) environment.moduleGraph.invalidateModule(module);
        }
        server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('add', reload);
      server.watcher.on('change', reload);
      server.watcher.on('unlink', reload);
    },
  };
}
