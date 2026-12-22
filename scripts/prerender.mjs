/** After the build: writes every page as finished HTML, plus the site map. */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';
const dist = join(import.meta.dirname, '../dist');
const manifest = JSON.parse(readFileSync(join(dist, '.vite/manifest.json'), 'utf8'));
const vite = await createServer({ server: { middlewareMode: true, hmr: false, ws: false, watch: null }, logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const { render, notFound, routes, siteUrl } = await vite.ssrLoadModule('/src/pages/render.ts');
const css = (name) => { const e = manifest[`src/styles/${name}.css`]; return `/${e.file}`; };
const tags = (page) => {
  let out = `<link rel="stylesheet" href="${css(page.style)}">`;
  if (page.entry) {
    const e = manifest[`src/${page.entry}.ts`];
    for (const i of e.imports ?? []) out += `<link rel="modulepreload" href="/${manifest[i].file}">`;
    out += `<script type="module" src="/${e.file}"></script>`;
  }
  return out;
};
const write = (file, page) => { const to = join(dist, file); mkdirSync(dirname(to), { recursive: true }); writeFileSync(to, page.html.replace('<!--assets-->', tags(page))); };
for (const r of routes()) write(r === '/' ? 'index.html' : `${r.slice(1)}/index.html`, render(r));
write('404.html', notFound());
writeFileSync(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes().map((r) => `<url><loc>${siteUrl}${r}</loc></url>`).join('')}</urlset>`);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
rmSync(join(dist, '.vite'), { recursive: true, force: true });
await vite.close();
console.log(`${routes().length + 1} pages written`);
