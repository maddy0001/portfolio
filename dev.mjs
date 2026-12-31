// Runs the site and its editor on your computer: node dev.mjs
// Saving in the editor here writes to content/content.json directly.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { extname, join, normalize, dirname } from 'node:path';
import { build } from './build.mjs';

const root = dirname(fileURLToPath(import.meta.url)); process.chdir(root);
process.env.PORTFOLIO_LOCAL ??= '1';
const port = +process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
const { headers: rules } = JSON.parse(await readFile('vercel.json', 'utf8')), common = Object.fromEntries(rules[0].headers.map(h => [h.key, h.value]));
const api = { '/api/login': await import('./api/login.js'), '/api/content': await import('./api/content.js') };

await build();
createServer(async (q, s) => {
  try {
    if (!/^(localhost|127\.0\.0\.1)(:|$)/.test(q.headers.host || '')) throw 0;
    const u = new URL(q.url, `http://${q.headers.host}`), fn = api[u.pathname]?.[q.method];
    if (fn) {
      const body = []; for await (const c of q) body.push(c);
      const r = await fn(new Request(u, { method: q.method, headers: q.headers, body: body.length ? Buffer.concat(body) : undefined }));
      if (q.method === 'PUT' && r.ok) await build();
      s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(await r.text());
    }
    let p = normalize(decodeURIComponent(u.pathname)); if (u.pathname.endsWith('/')) p += 'index.html'; if (!extname(p)) p += '.html';
    const f = join(root, 'dist', p); if (!f.startsWith(join(root, 'dist'))) throw 0;
    await stat(f); s.writeHead(200, { ...common, 'content-type': TYPES[extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); s.end(await readFile(f));
  } catch { s.writeHead(404, { 'content-type': 'text/plain' }); s.end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Site    http://localhost:${port}\nEditor  http://localhost:${port}/admin`));

