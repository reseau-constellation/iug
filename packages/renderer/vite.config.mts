/* eslint-env node */

import vue from '@vitejs/plugin-vue';
import {copyFileSync} from 'fs';
import {join} from 'node:path';
import {renderer} from 'unplugin-auto-expose';
import vuetify, { transformAssetUrls } from 'vite-plugin-vuetify';
import infoÉlectron from '../../.electron-vendors.cache.json' with { type: 'json' };
import {injectAppVersion} from '../../version/inject-app-version-plugin.mjs';
import rollupNodePolyFill from "rollup-plugin-polyfill-node";
import nodePolyfills from "@rolldown/plugin-node-polyfills";
import { defineConfig, PluginOption, ResolvedConfig, UserConfig } from 'vite';
import ViteFonts from "unplugin-fonts/vite";

const PACKAGE_ROOT = import.meta.dirname;
const PROJECT_ROOT = join(PACKAGE_ROOT, '../..');

const pourÉlectron = !process.env.WEB;

// C'est vraiment laid, mais rien d'autre marche...
if (pourÉlectron) {
  copyFileSync(join(PACKAGE_ROOT, 'indexÉlectron.html'), join(PACKAGE_ROOT, 'index.html'));
} else {
  copyFileSync(join(PACKAGE_ROOT, 'indexNavigateur.html'), join(PACKAGE_ROOT, 'index.html'));
}

const générerExtentions: () => PluginOption[] = () => {
  const extentions = [
    vue({ template: { transformAssetUrls } }),
    // https://github.com/vuetifyjs/vuetify-loader/tree/next/packages/vite-plugin
    vuetify({
      autoImport: true,
    }),
    ViteFonts({
      google: {
        families: [
          {
            name: "Roboto",
            styles: "wght@100;300;400;500;700;900",
          },
        ],
      },
    }),
    nodePolyfills(),
    {
      name: "vite:global-polyfill",
      transformIndexHtml: {
        handler(html) {
          return {
            html,
            tags: [
              {
                tag: "script",
                children: `
                function getGlobal() {
                  if (typeof globalThis === 'object') return globalThis;
                  if (typeof window === 'object') return window;
                }
                global = getGlobal()
              `,
                injectTo: "head-prepend",
              },
            ],
          };
        },
      },
    },
    viteIgnoreStaticImport(dépendancesÀExclure),
  ];
  if (pourÉlectron) {
    extentions.push(
      renderer.vite({
        preloadEntry: join(PACKAGE_ROOT, '../preload/src/index.ts'),
      }),
    );
  }
  extentions.push(injectAppVersion());
  return extentions;
};

function viteIgnoreStaticImport(importKeys: string[]) {
  return {
    name: "vite-plugin-ignore-static-import",
    enforce: "pre",
    // 1. insert to optimizeDeps.exclude to prevent pre-transform
    config(config: UserConfig) {
      config.optimizeDeps = {
        ...(config.optimizeDeps ?? {}),
        exclude: [...(config.optimizeDeps?.exclude ?? []), ...importKeys],
      };
    },
    // 2. push a plugin to rewrite the 'vite:import-analysis' prefix
    configResolved(resolvedConfig: ResolvedConfig) {
      const VALID_ID_PREFIX = `/@id/`;
      const reg = new RegExp(
        `${VALID_ID_PREFIX}(${importKeys.join("|")})`,
        "g",
      );
      // @ts-expect-error
      resolvedConfig.plugins.push({
        name: "vite-plugin-ignore-static-import-replace-idprefix",
        transform: (code) =>
          reg.test(code) ? code.replace(reg, (m, s1) => s1) : code,
      } as Plugin);
    },
    // 3. rewrite the id before 'vite:resolve' plugin transform to 'node_modules/...'
    resolveId: (id: string) => {
      if (importKeys.includes(id)) {
        return { id, external: true };
      }
    },
  };
}
const générerAliasRésolution = () => {
  const commun = {
    "/@/": join(PACKAGE_ROOT, "src") + "/",
    assert: "rollup-plugin-node-polyfills/polyfills/assert",
    crypto: "crypto-browserify",
    path: "rollup-plugin-node-polyfills/polyfills/path",
    "./buffer-globalThis": "crypto-browserify",
    stream: "rollup-plugin-node-polyfills/polyfills/stream",
    os: "rollup-plugin-node-polyfills/polyfills/os",
    process: "rollup-plugin-node-polyfills/polyfills/process-es6",
    util: "util",
  };
  if (pourÉlectron) {
    return Object.assign({}, commun, {});
  } else {
    return Object.assign({}, commun, {
      '#preload': join(PACKAGE_ROOT, 'src') + '/polyfillPreload',
    });
  }
};

// Pareil pour Électron ou non, parce qu'ici il s'agit de la partie interface (rendu)
const dépendancesÀExclure = [
  'chokidar',
  '@libp2p/tcp',
  '@libp2p/mdns',
  'env-paths',
  'datastore-fs',
  'blockstore-fs',
];


export default defineConfig({
  mode: process.env.MODE,
  root: PACKAGE_ROOT,
  envDir: PROJECT_ROOT,
  resolve: {
    alias: générerAliasRésolution(),
    extensions: ['.js', '.json', '.jsx', '.mjs', '.ts', '.tsx', '.vue'],
  },
  base: '', // pourÉlectron ? '' : '/iug/', // Plus nécessaire maintenant qu'on est sur appli.réseau-constellation.ca/
  server: {
    fs: {
      strict: true,
    },
  },
  build: {
    sourcemap: true,
    target: pourÉlectron ? `chrome${infoÉlectron.chrome}` : 'node26',
    outDir: pourÉlectron ? 'dist' : 'dist/web',
    assetsDir: '.',
    rollupOptions: {
      input: join(PACKAGE_ROOT, 'index.html'),
      external: dépendancesÀExclure,
      plugins: [rollupNodePolyFill()]
    },
    emptyOutDir: true,
    reportCompressedSize: false,
  },
  optimizeDeps: {
    exclude: dépendancesÀExclure,
  },
  plugins: générerExtentions(),
});
