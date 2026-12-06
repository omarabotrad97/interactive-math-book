import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function copyDirRecursive(src: string, dest: string) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

/**
 * Strangler-Fig Vite plugin for gradual migration:
 * - Serves `app.html` at `/` in Vite dev while keeping root `index.html` intact for legacy parity tests.
 * - Maps `/legacy.html` in dev to root `index.html`.
 * - Renames built `dist/app.html` -> `dist/index.html` and copies legacy runtime assets to `dist/`
 *   until Phase 7 retires the legacy bridge.
 */
function stranglerEntryPlugin(): Plugin {
  return {
    name: 'book-strangler-entry',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url || '/';
        const [pathname, search = ''] = url.split('?');
        if (pathname === '/' || pathname === '/app.html') {
          req.url = `/app.html${search ? `?${search}` : ''}`;
        } else if (pathname === '/legacy.html') {
          req.url = `/index.html${search ? `?${search}` : ''}`;
        }
        next();
      });
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const builtAppHtml = path.join(distDir, 'app.html');
      const distIndexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(builtAppHtml)) {
        fs.renameSync(builtAppHtml, distIndexHtml);
      }
      const rootLegacyIndex = path.resolve(__dirname, 'index.html');
      if (fs.existsSync(rootLegacyIndex)) {
        fs.copyFileSync(rootLegacyIndex, path.join(distDir, 'legacy.html'));
      }
      copyDirRecursive(path.resolve(__dirname, 'js'), path.join(distDir, 'js'));
      copyDirRecursive(path.resolve(__dirname, 'styles'), path.join(distDir, 'styles'));
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), stranglerEntryPlugin()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://127.0.0.1:3000',
        ws: true,
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: path.resolve(__dirname, 'app.html'),
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-router') || id.includes('react-dom') || id.includes(`${path.sep}react${path.sep}`)) {
              return 'vendor-react';
            }
            if (id.includes('motion') || id.includes('framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('zustand')) {
              return 'vendor-state';
            }
          }
          return undefined;
        },
      },
    },
  },
});
