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
 * React Vite entry plugin:
 * - Serves `app.html` at `/` in Vite dev while keeping root `index.html` intact for legacy parity/Pages compatibility.
 * - Renames built `dist/app.html` -> `dist/index.html` and copies lazy Grade 5 runtime assets (`js/`, `styles/`) to `dist/`.
 * - Ships the legacy vanilla site as a fallback at `dist/legacy/` (index.html + js/ + styles/),
 *   so `dist/` is one complete deployable site for GitHub Pages, Firebase Hosting and server.ts.
 */
function stranglerEntryPlugin(): Plugin {
  return {
    name: 'book-react-entry',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url || '/';
        const [pathname, search = ''] = url.split('?');
        if (pathname === '/' || pathname === '/app.html') {
          req.url = `/app.html${search ? `?${search}` : ''}`;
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
      copyDirRecursive(path.resolve(__dirname, 'js'), path.join(distDir, 'js'));
      copyDirRecursive(path.resolve(__dirname, 'styles'), path.join(distDir, 'styles'));

      const legacyDir = path.join(distDir, 'legacy');
      fs.mkdirSync(legacyDir, { recursive: true });
      fs.copyFileSync(path.resolve(__dirname, 'index.html'), path.join(legacyDir, 'index.html'));
      copyDirRecursive(path.resolve(__dirname, 'js'), path.join(legacyDir, 'js'));
      copyDirRecursive(path.resolve(__dirname, 'styles'), path.join(legacyDir, 'styles'));
    },
  };
}

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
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
