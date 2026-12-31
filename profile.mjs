// Writes your GitHub profile page from the same content as the site:
//   node profile.mjs https://your-site.vercel.app
// It saves the page and its pictures in ../maddy0001. The link is remembered, so later "node profile.mjs" is enough.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { THEMES, themeOf } from './src/themes.js';
import * as draw from './profile-svg.mjs';

const here = new URL('./', import.meta.url), out = new URL('../maddy0001/', here), file = new URL('README.md', out);
const c = JSON.parse(await readFile(new URL('content/content.json', here), 'utf8'));
const old = await readFile(file, 'utf8').catch(() => '');
const site = (process.argv[2] || /<!-- site: (\S+) -->/.exec(old)?.[1] || '').replace(/\/+$/, '');
if (site && !/^https:\/\/[^\s<>()"]+$/.test(site)) { console.error('The link must start with https://'); process.exit(1); }

const T = THEMES[themeOf(c)];
const shown = a => (a || []).filter(x => x && !x.hidden), t = s => String(s ?? '').replace(/</g, '&lt;').replace(/\s*\n\s*/g, ' ').trim();
const cell = s => t(s).replace(/\|/g, '\\|'), code = a => (a || []).map(x => `\`${t(x).replace(/`/g, '')}\``).join(' ');
const web = u => /^(https:\/\/|mailto:)[^\s()<>"]+$/.test(u || '') ? u : '';
const badge = (label, url) => `[![${t(label)}](https://img.shields.io/badge/${encodeURIComponent(label.replace(/-/g, '--').replace(/_/g, '__'))}-${T.bg.slice(1)}?style=for-the-badge&labelColor=${T.bg.slice(1)}&color=${T.acc.slice(1)})](${url})`;
const p = c.profile, jobs = shown(c.experience), work = shown(c.projects), quote = shown(c.quotes)[0];
const part = (title, rows) => rows.length ? [`## ${title}`, '', ...rows, ''] : [];

const user = 'maddy0001', cv = web(p.resumeLink) || (site && /^\/uploads\//.test(p.resume || '') ? site + p.resume : '');
const table = (head, rows) => rows.length ? [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`)] : [];
const named = (n, u) => web(u) ? `[${cell(n)}](${web(u)})` : cell(n);
await mkdir(new URL('assets/', out), { recursive: true });
const pics = {}; for (const k of ['roles', 'timeline', 'tools']) if (pics[k] = draw[k](c, T)) await writeFile(new URL(`assets/${k}.svg`, out), pics[k]);
const pic = (k, alt) => pics[k] ? [`<img src="assets/${k}.svg" width="800" alt="${alt}">`, ''] : [];

const md = [
  `<!-- site: ${site} -->`,
  '<div align="center">', '',
  `<img src="assets/header.gif" width="800" alt="${t(p.name).replace(/"/g, '')}, with a black hole turning above the name">`, '',
  `# ${t(p.name)}`, '', ...pic('roles', t(p.roles?.join(', ')).replace(/"/g, '')), `**${t(p.tag)}** · ${t(p.footer)}`, '',
  [site && badge('Portfolio', site), cv && badge('Resume', cv), ...shown(c.links).filter(l => web(l.url)).filter(l => !/github\.com/.test(l.url)).map(l => badge(l.label, web(l.url)))].filter(Boolean).join(' '), '',
  '</div>', '',
  ...part('About me', [t(c.journey?.about), '', ...((p.facts || []).length ? table(p.facts.map(f => cell(f.label)), [p.facts.map(f => `**${cell(f.value)}**`)]) : [])]),
  ...part('Insights', [...pic('timeline', 'Career timeline'), ...pic('tools', 'Most used tools')]),
  ...part('Experience', jobs.flatMap(j => [`### ${t(j.company)}`, '', `**${t(j.role)}** · ${t(j.when)}${j.place ? ` · ${t(j.place)}` : ''}`, '', ...(j.intro ? [t(j.intro), ''] : []), ...(j.points || []).map(b => `- ${t(b)}`), ...(j.tags?.length ? ['', code(j.tags)] : []), ''])),
  ...part('Projects', work.flatMap(x => [`### ${web(x.code) ? `[${t(x.title)}](${web(x.code)})` : t(x.title)}${x.badge ? ` · ${t(x.badge)}` : ''}`, '', `> ${t(x.subtitle)}`, '', t(x.text), '', (x.stats || []).map(s => `**${t(s.value)}** ${t(s.label)}`).join(' · '), '', code(x.tags) + (web(x.live) ? ` · [Open live](${web(x.live)})` : ''), ''])),
  ...part('Tech stack', table(['Area', 'Tools'], shown(c.skills).map(g => [`**${cell(g.group)}**`, code(g.items).replace(/\|/g, '\\|')]))),
  ...part('Achievements', table(['Result', 'Event', 'Year'], shown(c.awards).map(a => [`**${cell(a.rank)}**`, named(a.name, a.link), cell(a.when)]))),
  ...part('Certificates', table(['Certificate', 'Issuer'], shown(c.certificates).map(k => [named(k.name, k.link), cell(k.issuer)]))),
  ...part('Education', table(['Degree', 'School', 'Years', 'Score'], shown(c.education).map(e => [`**${cell(e.degree)}**`, cell([e.school, e.place].filter(Boolean).join(', ')), cell(e.when), cell(e.score)]))),
  ...shown(c.extra).flatMap(s => part(t(s.title).replace(/\*/g, ''), (s.items || []).flatMap(i => [`- **${named(i.title, i.link)}**${i.subtitle ? `, ${t(i.subtitle)}` : ''}${i.when ? ` (${t(i.when)})` : ''}${i.text ? `: ${t(i.text)}` : ''}`, ...(i.points || []).map(b => `  - ${t(b)}`)]))),
  ...part('GitHub activity', ['<img src="assets/activity.svg" width="800" alt="Contributions in the last year, with a small ship flying over them">', '', '<img src="assets/stats.svg" width="800" alt="Repositories, stars and top languages">', '', '<sub>Redrawn every day from my public GitHub data.</sub>']),
  ...part('Contact', [t(c.contact?.text), '', shown(c.links).filter(l => web(l.url)).map(l => `[${t(l.label)}](${web(l.url)})`).join(' · ')]),
  ...(quote ? ['---', '', `> ${t(quote.text)}`, '>', `> ${t(quote.by)}`] : []),
].join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
await writeFile(file, md);
await writeFile(new URL('scripts/colours.json', out), JSON.stringify({ user, ...T }, null, 2) + '\n').catch(() => {});
console.log(site ? 'Profile page updated in ../maddy0001' : 'Profile page written without a portfolio link. After you deploy, run: node profile.mjs https://your-site.vercel.app');
