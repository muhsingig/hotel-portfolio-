/**
 * Draws the placeholder creator films and encodes them to MP4 in Chrome.
 *   node scripts/films.mjs                    everything
 *   node scripts/films.mjs nine-doors         one campaign
 *   node scripts/films.mjs nine-doors/02      one film
 *   node scripts/films.mjs portrait           the portrait
 *   node scripts/films.mjs headshots          the casting call's headshots
 *   add --stills to only draw contact sheets into .shots/films, --check to play the finished files
 */
import { createServer } from 'node:http';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './browser.mjs';
import { extras } from './films/extras.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), want = args.filter((a) => !a.startsWith('--')), stills = args.includes('--stills'), checking = args.includes('--check');
const times = args.find((a) => a.startsWith('--at='))?.slice(5).split(',').map(Number);
const { site } = await import('../src/content/site.ts');

const jobs = [
  ...site.campaigns.flatMap((c) => (c.story?.films ?? []).map((f) => ({ id: `${c.slug}/${f.file}`, out: `public/campaigns/${c.slug}/${f.file}`, captions: f.captions }))),
  ...extras,
].filter((j) => !want.length || want.some((w) => j.id === w || j.id.startsWith(w + '/')));
const portrait = !want.length || want.includes('portrait');
const heads = !want.length || want.includes('headshots');
if (!jobs.length && !portrait && !heads) { console.error('No film is called', want.join(', ')); process.exit(1); }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.mp4': 'video/mp4', '.jpg': 'image/jpeg', '.vtt': 'text/vtt' };
const server = createServer(async (req, res) => {
  const file = normalize(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body); } catch { res.writeHead(404).end(); }
});
await new Promise((ok, no) => server.once('error', no).listen(5190, '127.0.0.1', ok));

const stamp = (s) => `00:00:${s.toFixed(3).padStart(6, '0')}`;
const vtt = (lines, dur) => { const part = dur / lines.length; return 'WEBVTT\n\n' + lines.map((l, i) => `${i + 1}\n${stamp(i * part + 0.25)} --> ${stamp((i + 1) * part - 0.2)}\n${l}\n`).join('\n'); };
const save = async (path, b64) => { const f = join(root, path); await mkdir(dirname(f), { recursive: true }); await writeFile(f, Buffer.from(b64, 'base64')); return Math.round((await stat(f)).size / 1024); };

let browser;
try {
  browser = await launch();
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error('page:', e.message));
  page.on('console', (m) => { if (m.type() === 'error') console.error('page:', m.text()); });
  await page.goto('http://127.0.0.1:5190/scripts/films/index.html');
  await page.waitForFunction(() => window.ready, null, { timeout: 20000 });
  for (const job of jobs) {
    const t0 = Date.now(), name = job.id.replace('/', '-');
    if (checking) { const { strip, ...facts } = await page.evaluate((u) => window.check(u), '/' + job.out + '.mp4'); await save(`.shots/films/${name}-mp4.jpg`, strip); console.log(job.id, JSON.stringify(facts)); continue; }
    if (stills) { await save(`.shots/films/${name}.jpg`, await page.evaluate(([id, ts]) => window.sheet(id, ts), [job.id, times])); console.log(job.id, 'sheet', Date.now() - t0, 'ms'); continue; }
    const film = await page.evaluate((id) => window.encode(id), job.id);
    const kb = await save(job.out + '.mp4', film.mp4), jpg = await save(job.out + '.jpg', film.jpg);
    await writeFile(join(root, job.out + '.vtt'), vtt(job.captions, film.dur));
    console.log(job.id, `mp4 ${kb} KB (${film.parts.join(' + ')}), jpg ${jpg} KB, ${film.dur}s, ${((Date.now() - t0) / 1000).toFixed(1)}s to make`);
  }
  if (portrait && !checking) console.log('portrait', await save(stills ? '.shots/films/portrait.jpg' : 'public/portrait.jpg', await page.evaluate(() => window.portrait())), 'KB');
  if (heads && stills) console.log('headshots', await save('.shots/films/headshots.jpg', await page.evaluate(() => window.headSheet())), 'KB');
  else if (heads && !checking) for (const id of await page.evaluate(() => window.heads)) console.log(id, await save(`public/casting/${id}.jpg`, await page.evaluate((x) => window.headshot(x), id)), 'KB');
} finally { await browser?.close(); server.close(); }
