import react from '@vitejs/plugin-react';
import { defaultClientConditions, defaultServerConditions, type InlineConfig, type Plugin } from 'vite';
import type { ResolvedTravelConfig } from '@travinfo/core';
import { entryClient } from './paths.js';
import { travelPlugin } from './plugin.js';
import type { BuildInfo } from './version.js';

export function createViteConfig(root: string, config: ResolvedTravelConfig, buildInfo?: BuildInfo): InlineConfig {
  return {
    root,
    base: config.base,
    configFile: false,
    appType: 'custom',
    clearScreen: false,
    plugins: [react(), resolveReactFromSite(), travelPlugin(root, config, buildInfo)],
    resolve: { conditions: ['source', ...defaultClientConditions] },
    optimizeDeps: { entries: [entryClient] },
    ssr: { resolve: { conditions: ['source', ...defaultServerConditions] } },
  };
}

function resolveReactFromSite(): Plugin {
  return {
    name: 'travinfo:resolve-react',
    enforce: 'post',
    config(viteConfig) {
      const include = viteConfig.optimizeDeps?.include;
      if (!include) return;
      viteConfig.optimizeDeps!.include = include.map((dep) =>
        dep === 'react' || dep.startsWith('react/') || dep.startsWith('react-dom') ? `@travinfo/site > ${dep}` : dep,
      );
    },
  };
}
