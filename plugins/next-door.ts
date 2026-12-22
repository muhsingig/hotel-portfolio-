import { join } from 'node:path';
import type { Plugin } from 'vite';
import { readMedia } from './media.ts';
import { signShapes } from './signs.ts';

const VIRTUAL = ['virtual:media', 'virtual:signs'];

/** Serves the pages in development and gives the site its media list and rooftop lettering. */
export function nextDoor(): Plugin {
  let root = '';
  return {
    name: 'next-door',
    configResolved(config) { root = config.root; },
    resolveId: (id) => (VIRTUAL.includes(id) ? `\0${id}` : undefined),
    async load(id) {
      if (id === '\0virtual:media') return `export default ${JSON.stringify(readMedia(join(root, 'public')))}`;
      if (id === '\0virtual:signs') {
        this.addWatchFile(join(root, 'src/content/site.ts'));
        return `export default ${JSON.stringify(await signShapes(root))}`;
      }
      return undefined;
    },
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (!/[\\/]public[\\/]/.test(file)) return;
        const module = server.moduleGraph.getModuleById('\0virtual:media');
        if (module) server.moduleGraph.invalidateModule(module);
      });
      return () => {
        server.middlewares.use(async (req, res, next) => {
          const url = (req.originalUrl ?? '/').split('?')[0]!;
          if (/\.\w+$/.test(url) && !url.endsWith('.html')) return next();
          try {
            const { render } = (await server.ssrLoadModule('/src/pages/render.ts')) as typeof import('../src/pages/render.ts');
            const page = render(url);
            const script = page.entry ? `<script type="module" src="/src/${page.entry}.ts"></script>` : '';
            const html = page.html.replace('<!--assets-->', `<link rel="stylesheet" href="/src/styles/${page.style}.css">${script}`);
            res.statusCode = page.status;
            res.setHeader('Content-Type', 'text/html');
            res.end(await server.transformIndexHtml(url, html));
          } catch (error) {
            server.ssrFixStacktrace(error as Error);
            next(error);
          }
        });
      };
    },
  };
}

