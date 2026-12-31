// Builds the site into dist/. No dependencies: node build.mjs
import { readFile, writeFile, mkdir, cp, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { renderBody, clientData, esc, url } from './src/render.js';
import { logo } from './src/logos.js';
import { THEMES, themeCSS, themeOf, hasPicker } from './src/themes.js';

const root = new URL('./', import.meta.url), at = p => new URL(p, root);

export async function build() {
  const raw = await readFile(at('content/content.json'), 'utf8'), c = JSON.parse(raw);
  const css = themeCSS() + (await readFile(at('src/site.css'), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '');
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL, base = host ? `https://${host}` : '';
  const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
  const person = { '@context': 'https://schema.org', '@type': 'Person', name: c.profile.name, jobTitle: c.profile.roles?.[0], url: base || undefined, sameAs: (c.links || []).filter(l => !l.hidden && /^https/.test(url(l.url))).map(l => l.url) };
  const t = esc(c.site.title), d = esc(c.site.description);
  const html = `<!DOCTYPE html>
<html lang="en" data-theme="${themeOf(c)}" data-themes="${hasPicker(c) ? Object.keys(THEMES).join(' ') : ''}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${t}</title>
<meta name="description" content="${d}">
<meta name="theme-color" content="${THEMES[themeOf(c)].bg}">
<script src="/theme-boot.js"></script>
<meta property="og:type" content="website"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}">
${base ? `<meta property="og:url" content="${base}/"><link rel="canonical" href="${base}/">\n` : ''}<meta property="og:image" content="${base}/og-image.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="modulepreload" href="/main.js"><link rel="modulepreload" href="/render.js"><link rel="modulepreload" href="/themes.js">
<style>${css}</style>
</head>
<body>
<div id="app">${renderBody(c, logo)}</div>
<script type="application/ld+json">${json(person)}</script>
<script type="application/json" id="data">${json(clientData(c))}</script>
<script type="module" src="/main.js"></script>
</body>
</html>`;
  await rm(at('dist/'), { recursive: true, force: true });
  await mkdir(at('dist/'), { recursive: true });
  await cp(at('public/'), at('dist/'), { recursive: true });
  await writeFile(at('dist/index.html'), html);
  for (const f of ['main.js', 'render.js', 'themes.js', 'logos.js', 'theme-boot.js', 'admin.html', 'admin.css', 'admin.js']) await cp(at('src/' + f), at('dist/' + f));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { await build(); console.log('Built dist/'); }
