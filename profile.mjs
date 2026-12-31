// Writes your GitHub profile page from the same content as the site:
//   node profile.mjs https://your-site.vercel.app
// It saves ../maddy0001/README.md. The link is remembered, so later "node profile.mjs" is enough.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const here = new URL('./', import.meta.url), out = new URL('../maddy0001/', here), file = new URL('README.md', out);
const c = JSON.parse(await readFile(new URL('content/content.json', here), 'utf8'));
const old = await readFile(file, 'utf8').catch(() => '');
const site = (process.argv[2] || /<!-- site: (\S+) -->/.exec(old)?.[1] || '').replace(/\/+$/, '');
if (site && !/^https:\/\/[^\s<>()"]+$/.test(site)) { console.error('The link must start with https://'); process.exit(1); }

const shown = a => (a || []).filter(x => x && !x.hidden), t = s => String(s ?? '').replace(/</g, '&lt;').replace(/\s*\n\s*/g, ' ').trim();
const cell = s => t(s).replace(/\|/g, '\\|'), code = a => (a || []).map(x => `\`${t(x).replace(/`/g, '')}\``).join(' ');
const web = u => /^(https:\/\/|mailto:)[^\s()<>"]+$/.test(u || '') ? u : '';
const badge = (label, url) => `[![${t(label)}](https://img.shields.io/badge/${encodeURIComponent(label.replace(/-/g, '--').replace(/_/g, '__'))}-000000?style=for-the-badge)](${url})`;
const p = c.profile, jobs = shown(c.experience), work = shown(c.projects), quote = shown(c.quotes)[0];
const part = (title, rows) => rows.length ? [`## ${title}`, '', ...rows, ''] : [];

const md = [
  `<!-- site: ${site} -->`,
  '<div align="center">', '',
  `<img src="assets/header.gif" width="800" alt="${t(p.name).replace(/"/g, '')}, with a black hole turning above the name">`, '',
  `# ${t(p.name)}`, '', `**${t(p.roles?.[0])}** · ${t(p.tag)}`, '',
  [site && badge('Portfolio', site), ...shown(c.links).filter(l => web(l.url)).filter(l => !/github\.com/.test(l.url)).map(l => badge(l.label, web(l.url)))].filter(Boolean).join(' '), '',
  '</div>', '',
  t(c.journey?.about), '',
  ...((p.facts || []).length ? [`| ${p.facts.map(f => cell(f.label)).join(' | ')} |`, `|${p.facts.map(() => ':---:').join('|')}|`, `| ${p.facts.map(f => `**${cell(f.value)}**`).join(' | ')} |`, ''] : []),
  ...part('Projects', work.flatMap(x => [`### ${web(x.code) ? `[${t(x.title)}](${web(x.code)})` : t(x.title)}${x.badge ? ` · ${t(x.badge)}` : ''}`, '', `*${t(x.subtitle)}*`, '', t(x.text), '', (x.stats || []).map(s => `**${t(s.value)}** ${t(s.label)}`).join(' · '), '', code(x.tags) + (web(x.live) ? ` · [Open live](${web(x.live)})` : ''), ''])),
  ...part('Experience', jobs.flatMap(j => [`<details${j === jobs[0] ? ' open' : ''}>`, `<summary><b>${t(j.company)}</b> · ${t(j.role)} · ${t(j.when)}</summary>`, '', ...(j.intro ? [t(j.intro), ''] : []), ...(j.points || []).map(b => `- ${t(b)}`), ...(j.tags?.length ? ['', code(j.tags)] : []), '', '</details>'])),
  ...part('Tools', shown(c.skills).flatMap(g => [`**${t(g.group)}:** ${code(g.items)}`, ''])),
  ...part('Achievements', shown(c.awards).map(a => `- **${t(a.rank)}**, ${t(a.name)} (${t(a.when)})`)),
  ...part('Education', shown(c.education).map(e => `- **${t(e.degree)}**, ${t(e.school)} · ${t(e.when)} · ${t(e.score)}`)),
  ...part('Certificates', [shown(c.certificates).map(k => `${t(k.name)} (${t(k.issuer)})`).join(' · ')].filter(Boolean)),
  ...(quote ? ['---', '', `> ${t(quote.text)}`, '>', `> ${t(quote.by)}`] : []),
].join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
await mkdir(out, { recursive: true }); await writeFile(file, md);
console.log(site ? 'Profile page updated: ../maddy0001/README.md' : 'Profile page written without a portfolio link. After you deploy, run: node profile.mjs https://your-site.vercel.app');
