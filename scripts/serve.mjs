/** A small static server for the finished site in /dist, with compression like a real host. */
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
const root = join(import.meta.dirname, '../dist');
const port = +(process.argv[2] ?? process.env.PORT ?? 4317);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.mp4': 'video/mp4', '.webm': 'video/webm', '.vtt': 'text/vtt', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml', '.json': 'application/json' };
const cache = new Map();
createServer((req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[\\/])+/, '');
  let file = join(root, path);
  let status = 200;
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { file = join(root, '404.html'); status = 404; }
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  const headers = { 'Content-Type': type, 'Cache-Control': path.startsWith('/assets') || path.startsWith('\\assets') ? 'public, max-age=31536000, immutable' : 'public, max-age=600' };
  const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? '');
  if (range) {
    const all = readFileSync(file); const from = +range[1]; const to = range[2] ? Math.min(+range[2], all.length - 1) : all.length - 1;
    res.writeHead(206, { ...headers, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${from}-${to}/${all.length}`, 'Content-Length': to - from + 1 });
    return res.end(all.subarray(from, to + 1));
  }
  const accepts = req.headers['accept-encoding'] ?? '';
  const how = /text|javascript|json|svg|xml/.test(type) ? (/\bbr\b/.test(accepts) ? 'br' : /gzip/.test(accepts) ? 'gzip' : '') : '';
  const key = `${file}|${how}|${statSync(file).mtimeMs}`;
  if (!cache.has(key)) { const all = readFileSync(file); cache.set(key, how === 'br' ? brotliCompressSync(all, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } }) : how ? gzipSync(all) : all); }
  const body = cache.get(key);
  res.writeHead(status, { ...headers, 'Content-Length': body.length, 'Accept-Ranges': 'bytes', ...(how && { 'Content-Encoding': how, Vary: 'Accept-Encoding' }) });
  res.end(body);
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
