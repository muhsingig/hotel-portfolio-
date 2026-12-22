/** node scripts/perf.mjs <url> [size]: how long one picture takes on this machine's graphics chip, and what it is spent on. */
import { launch, open } from './browser.mjs';
const [url = 'http://127.0.0.1:5170/?bench&scale=1', size = 'desktop'] = process.argv.slice(2);
const browser = await launch(), page = await open(browser, size);
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => document.querySelector('[data-stage].ready') && window.bench, null, { timeout: 60000 });
await page.waitForTimeout(2500);
const run = (label, before = '') => page.evaluate(([l, js]) => { const r = window.inside; const undo = new Function('i', js)(r); window.bench(3); const t = window.bench(14); undo?.(); return `${l}: ${t.toFixed(1)} ms`; }, [label, before]);
console.log(await run('everything'));
console.log(await run('no walls', 'const m=[];i.plots.forEach(p=>Object.values(p.parts).forEach(x=>{m.push([x,x.visible]);x.visible=false}));return()=>m.forEach(([x,v])=>x.visible=v)'));


console.log(await run('nothing but lens', 'i.scene.visible=false;return()=>i.scene.visible=true'));
console.log(await page.evaluate(() => [...window.inside.plots].map(([k, p]) => `${k} ${p.triangles}`).join(', ')));
await browser.close();
