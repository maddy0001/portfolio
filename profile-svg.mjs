// Animated pictures for the GitHub profile page, drawn from your content. Used by profile.mjs.
const shown = a => (Array.isArray(a) ? a : []).filter(v => v && !v.hidden), list = a => Array.isArray(a) ? a.filter(Boolean) : [];

// Worked out from the content, so the pictures update when it does.
const MON = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
// "Jul 2026 – Sep 2026", "2024 - Present" or "Apr 2019" to [start, end] in years; null if there is no date in it.
function span(when, now) {
  const at = [...String(when ?? '').matchAll(/(?:([a-z]{3})[a-z]*\.?\s+)?((?:19|20)\d\d)|\b(present|now|today|current)\b/gi)].slice(0, 2)
    .map(m => m[3] ? { a: now, b: now } : m[1] && m[1].toLowerCase() in MON ? { a: +m[2] + MON[m[1].toLowerCase()] / 12, b: +m[2] + (MON[m[1].toLowerCase()] + 1) / 12 } : { a: +m[2], b: +m[2] + 1 });
  if (!at.length || at[0].a >= now) return null;
  const e = Math.min(now, at.at(-1).b); return e > at[0].a ? [at[0].a, e] : null;
}
function insights(c, now = new Date()) {
  const t = now.getFullYear() + (now.getMonth() + 1) / 12, jobs = shown(c.experience), work = shown(c.projects);
  const line = (a, name) => a.map(x => ({ name: name(x), when: x.when, at: span(x.when, t) })).filter(x => x.at && x.name).sort((p, q) => q.at[0] - p.at[0]).slice(0, 12);
  const use = new Map();
  for (const x of [...work, ...jobs]) for (const k of new Set(list(x.tags).map(s => String(s).trim()).filter(Boolean))) { const id = k.toLowerCase().replace(/\.js$/, ''), o = use.get(id) || { name: k, n: 0 }; o.n++; use.set(id, o); }
  return { work: line(jobs, x => x.company), study: line(shown(c.education), x => x.degree), tools: [...use.values()].sort((a, b) => b.n - a.n).slice(0, 8),
    counts: [[jobs.length, 'role'], [work.length, 'project'], [shown(c.certificates).length, 'certificate'], [new Set(shown(c.skills).flatMap(g => list(g.items))).size, 'skill']].filter(x => x[0]), now: t };
}

const x = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), cut = (s, n) => String(s).length > n ? String(s).slice(0, n - 1).trimEnd() + '…' : String(s);
const SANS = '-apple-system,Segoe UI,Helvetica,Arial,sans-serif', MONO = 'ui-monospace,SFMono-Regular,Consolas,monospace';
const frame = (w, h, t, label, body, css = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${x(label)}"><style>text{font-family:${SANS};fill:${t.soft}}.m{font-family:${MONO};fill:${t.mut};font-size:12px}.h{font-size:17px;font-weight:700;fill:${t.fg}}.g{transform-box:fill-box;transform-origin:0 50%;animation:g .9s cubic-bezier(.2,.7,.2,1) both}@keyframes g{from{transform:scaleX(0)}}${css}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style><rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="10" fill="${t.bg}" stroke="${t.acc}" stroke-opacity=".3"/>${body}</svg>\n`;

export function roles(c, t) {
  const r = (c.profile.roles || []).filter(Boolean).slice(0, 8), n = Math.max(1, r.length), each = 3, all = n * each, a = 100 / n;
  const css = n > 1 ? `.r{opacity:0;animation:r ${all}s infinite}@keyframes r{0%{opacity:0;transform:translateY(12px)}${(a * .12).toFixed(2)}%,${(a * .88).toFixed(2)}%{opacity:1;transform:none}${a.toFixed(2)}%,100%{opacity:0;transform:translateY(-12px)}}@media(prefers-reduced-motion:reduce){.r:first-of-type{opacity:1}}` : '';
  return frame(800, 64, t, r.join('. '), r.map((s, i) => `<text class="r" x="400" y="40" text-anchor="middle" style="font-family:${MONO};font-size:20px;fill:${i % 2 ? t.acc2 : t.acc};animation-delay:${i * each}s">${x(cut(s, 60))}</text>`).join(''), css);
}
export function timeline(c, t) {
  const d = insights(c), rows = [...d.work.map(r => ({ ...r, col: t.acc })), ...d.study.map(r => ({ ...r, col: t.acc2, s: 1 }))];
  if (!rows.length) return '';
  const y0 = Math.floor(Math.min(...rows.map(r => r.at[0]))), X = 270, W = 500, px = v => +(X + (v - y0) / (d.now - y0) * W).toFixed(1), H = 34, gap = d.study.length && d.work.length ? 30 : 0;
  const yOf = i => 76 + i * H + (i >= d.work.length ? gap : 0), h = yOf(rows.length - 1) + 58, step = Math.ceil((d.now - y0) / 8); let ax = '';
  for (let y = y0; y < d.now - .3; y += step) ax += `<line x1="${px(y)}" x2="${px(y)}" y1="58" y2="${h - 34}" stroke="${t.fg}" stroke-opacity=".1"/><text class="m" x="${px(y)}" y="${h - 16}" text-anchor="middle">${y}</text>`;
  return frame(800, h, t, 'Career timeline: ' + rows.map(r => `${r.name}, ${r.when}`).join('; '), `<text class="h" x="24" y="34">Career timeline</text>${d.work.length ? '<text class="m" x="24" y="58">Work</text>' : ''}${gap ? `<text class="m" x="24" y="${yOf(d.work.length) - 18}">Study</text>` : ''}${ax}` +
    rows.map((r, i) => `<text x="24" y="${yOf(i) + 4}" font-size="14">${x(cut(r.name, 31))}</text><rect class="g" style="animation-delay:${i * .08}s" x="${px(r.at[0])}" y="${yOf(i) - 7}" width="${Math.max(7, px(r.at[1]) - px(r.at[0])).toFixed(1)}" height="14" rx="4" fill="${r.col}"/>`).join(''));
}
export function tools(c, t) {
  const d = insights(c), top = Math.max(1, ...d.tools.map(k => k.n)); if (!d.tools.length) return '';
  return frame(800, 74 + d.tools.length * 32, t, 'Most used tools: ' + d.tools.map(k => `${k.name} ${k.n}`).join(', '), `<text class="h" x="24" y="34">Most used tools</text><text class="m" x="776" y="34" text-anchor="end">projects and roles that used each</text>` +
    d.tools.map((k, i) => `<text x="24" y="${74 + i * 32}" font-size="14">${x(cut(k.name, 22))}</text><rect class="g" style="animation-delay:${i * .08}s" x="200" y="${62 + i * 32}" width="${(k.n / top * 530).toFixed(1)}" height="14" rx="4" fill="${t.acc}"/><text x="776" y="${74 + i * 32}" text-anchor="end" style="font-family:${MONO};font-size:14px;fill:${t.fg}">${k.n}</text>`).join(''));
}
