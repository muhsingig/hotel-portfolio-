import { launch, open } from './browser.mjs';
const b = await launch(); const p = await open(b, 'desktop');
console.log(await p.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return [g.getParameter(e.UNMASKED_RENDERER_WEBGL), g.getParameter(g.MAX_SAMPLES), typeof VideoEncoder].join(' | '); }));
console.log(await p.evaluate(async () => { const r = await VideoEncoder.isConfigSupported({ codec: 'avc1.42001f', width: 540, height: 960, bitrate: 4e5, framerate: 24 }); return r.supported; }).catch(e=>e.message));
await b.close();
