import { isIP } from 'node:net'
import { fileURLToPath } from 'node:url'

// Vite settings every web app shares; an app merges its own on top.
// Core has no node_modules, so nothing here may import a package.

const host = process.env.NUCLEUS_HOST || 'nucleus.olm-altair.ts.net'
const shortHost = host.split('.')[0]

// Options for vite-svg-loader. Core's icons need the plugin: they are imported as `foo.svg?component`.
export const svg = {
  defaultImport: 'url',
  svgo: true,
  svgoConfig: {
    plugins: [{ name: 'preset-default', params: { overrides: { removeViewBox: false, convertColors: false } } }],
  },
}

// Pass the import.meta.url of the app's vite.config.js.
export function shared(configUrl) {
  const dir = (path) => fileURLToPath(new URL(path, configUrl))
  return {
    css: {
      transformer: 'lightningcss',
      lightningcss: {
        // Concrete versions: open-ended ranges resolve to no targets and silently disable prefixing.
        targets: {
          safari: (15 << 16) | (4 << 8),
          ios_saf: (15 << 16) | (4 << 8),
          firefox: 103 << 16,
          chrome: 90 << 16,
          edge: 90 << 16,
        },
      },
    },
    build: { cssMinify: 'lightningcss' },
    resolve: {
      preserveSymlinks: true,
      alias: { '@': dir('./src'), '@core': dir('./core'), '@widgets-core': dir('./widgets/core') },
    },
    server: {
      host: '0.0.0.0',
      allowedHosts: isIP(host) || shortHost === host ? [host] : [host, shortHost],
      // Swift build folders sit next to the web plugins: thousands of files to poll for nothing.
      watch: { ignored: ['**/.build/**'] },
    },
  }
}
