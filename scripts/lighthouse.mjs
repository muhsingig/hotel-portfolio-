/** node scripts/lighthouse.mjs [phone|desktop] [path ...]: measures the finished site in /dist. Run `npm run build` first. */
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import * as launcher from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';

const [size = 'phone', ...asked] = process.argv.slice(2), paths = asked.length ? asked : ['/', '/campaign/four-oclock-face', '/quick'], port = 4318;
const server = spawn(process.execPath, ['scripts/serve.mjs', String(port)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 900));
mkdirSync('.lighthouse', { recursive: true });
try {
  for (const path of paths) {
    const chrome = await launcher.launch({ chromeFlags: ['--headless=new', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
    try {
      const { lhr } = await lighthouse(`http://127.0.0.1:${port}${path}`, { port: chrome.port, output: 'json', logLevel: 'error' }, size === 'desktop' ? desktopConfig : undefined);
      const score = Object.values(lhr.categories).map((c) => `${c.title} ${c.score === null ? 'none' : Math.round(c.score * 100)}`).join(', ');
      const time = ['largest-contentful-paint', 'cumulative-layout-shift', 'total-blocking-time', 'speed-index'].map((a) => `${lhr.audits[a].title} ${lhr.audits[a].displayValue}`).join(', ');
      console.log(`${size} ${path}\n  ${score}\n  ${time}`);
      for (const c of Object.values(lhr.categories)) if (c.id !== 'performance') for (const r of c.auditRefs) { const a = lhr.audits[r.id]; if (a.score !== null && a.score < 1 && r.weight > 0) console.log(`  fix: ${c.title}: ${a.title}`); }
      writeFileSync(`.lighthouse/${size}${path.replace(/\W+/g, '-')}.json`, JSON.stringify(lhr));
    } finally { try { await chrome.kill(); } catch { /* Windows sometimes holds on to the temporary folder */ } }
  }
} finally { server.kill(); }
