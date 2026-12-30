import { join } from 'node:path';
import { loadSiteData } from '@travinfo/core/node';
import type { ResolvedTravelConfig } from '@travinfo/core';
import type { Plugin } from 'vite';
import { bannerImages, matchBannerRequest, renderBanner } from './banners.js';
import { readLicense } from './licenses.js';
import { readBuildInfo, type BuildInfo } from './version.js';

const VIRTUAL_ID = 'virtual:travinfo';
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const DATA_FOLDERS = ['travels', 'booklets', 'places'];

export function travelPlugin(root: string, config: ResolvedTravelConfig, buildInfo?: BuildInfo): Plugin {
  const dataDirs = DATA_FOLDERS.map((folder) => join(root, folder));
  let pwa = false;

  return {
    name: 'travinfo',
    configResolved(resolved) {
      pwa = resolved.command === 'build';
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    async load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const data = await loadSiteData(root, config.base);
      const banners = await bannerImages(root, config, data.booklets);
      const build = buildInfo ?? (await readBuildInfo(root));
      const bundle = { config, ...data, ...build, pwa, banners };
      return `export default ${JSON.stringify(bundle)};`;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent(req.url?.split('?')[0] ?? '');
        if (!path.startsWith(`${config.base}licenses/`)) return next();
        readLicense(root, path.slice(config.base.length))
          .then((text) => {
            if (text === undefined) return next();
            res.setHeader('Content-Type', 'text/plain; charset=utf-8');
            res.end(text);
          })
          .catch(next);
      });
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] ?? '';
        if (!path.startsWith(config.base) || !path.endsWith('.webp')) return next();
        loadSiteData(root, config.base)
          .then(async (data) => {
            const request = matchBannerRequest(decodeURIComponent(path.slice(config.base.length)), root, data.booklets);
            if (!request) return next();
            res.setHeader('Content-Type', 'image/webp');
            res.setHeader('Cache-Control', 'no-cache');
            res.end(await renderBanner(request.source, request.width));
          })
          .catch(next);
      });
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
