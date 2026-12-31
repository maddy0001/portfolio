// Turns content.json into the page's HTML. The build uses it to pre-render the
// site, and the editor's live preview uses the same code in the browser.

import { THEMES, themeOf, hasPicker } from './themes.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Only web, mail, phone and same-site links. Anything else (javascript: and so on) is dropped.
export const url = u => { u = String(u ?? '').trim(); return /^(https?:\/\/|mailto:|tel:|blob:|#|\/(?!\/))/i.test(u) ? esc(u) : ''; };
const shown = a => (Array.isArray(a) ? a : []).filter(x => x && !x.hidden);
const list = a => Array.isArray(a) ? a.filter(Boolean) : [];
const br = s => esc(s).replace(/\n/g, '<br>');
const outline = s => br(s).replace(/\*([^*]+)\*/g, '<em>$1</em>');                 // *word* = outlined
const rich = s => br(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');                    // **word** = bright
const pad = n => String(n).padStart(2, '0');
const chips = a => list(a).length ? `<ul class="chips">${list(a).map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : '';
const ext = u => /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : '';
const icon = d => `<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="${d}"/></svg>`;
const UR = icon('M5 11l6-6M6 5h5v5'), DOWN = icon('M8 2v11M3.5 8.5L8 13l4.5-4.5');
const h2 = s => `<h2 class="big rv">${outline(s)}</h2>`;

const NODE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.3 11l9.4-5M7.3 13l9.4 5"/></svg>';
let logo = () => '';                              // set by renderBody; the logo file stays out of the visitor's download
const mark = n => { const d = logo(n); return d ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>` : ''; };
// The terminal's scenes. Content from before scenes existed has one terminal.
export const scenes = c => { const a = shown(c.stack?.sessions).filter(s => list(s.lines).length); return Array.isArray(c.stack?.sessions) ? a : list(c.stack?.terminal).length ? [{ name: 'demo', title: c.stack.terminalTitle, lines: c.stack.terminal }] : []; };
const TOOL_POS = [[5, 16], [30, 10], [64, 12], [89, 17], [3, 54], [90, 42], [2, 83], [20, 89], [78, 87], [92, 74], [46, 90], [12, 34]];

function hero(c) {
  const p = c.profile;
  return `<section class="hero" id="home" data-sec>
  <canvas id="nameCanvas" aria-hidden="true"></canvas>
  <div class="sky" aria-hidden="true">${list(p.tools).slice(0, TOOL_POS.length).map((n, k) => `<span class="tool ${k % 3 ? 'hm' : ''}" style="left:min(${TOOL_POS[k][0]}%,100% - 100px);top:${TOOL_POS[k][1]}%;--p:${8 + k % 4 * 2}s;--d:${-k * .9}s;--r:${(k % 5 - 2) * 4}deg;--o:${k % 3 ? .6 : 1}">${mark(n)}${esc(n)}</span>`).join('')}</div>
  <div class="hero-inner">
    ${p.tag ? `<p class="tag"><b></b>${esc(p.tag)}</p>` : ''}
    <div id="nameSlot"><h1>${esc(p.name)}</h1></div>
    <p class="role" id="role"><span class="t">${esc(list(p.roles)[0])}</span><span class="cur" aria-hidden="true"></span></p>
    <ul class="facts">${list(p.facts).map(f => `<li><b>${esc(f.value)}</b> ${esc(f.label)}</li>`).join('')}</ul>
  </div>
  <div class="hero-foot" aria-hidden="true"><span>scroll</span><i></i></div>
</section>`;
}

function journey(c) {
  const jobs = shown(c.experience), edu = shown(c.education);
  return `<section class="journey" id="journey" data-sec><div class="wrap">
  <div class="j-grid">
    <div class="j-left">${h2(c.journey.heading)}<p class="about">${rich(c.journey.about)}</p></div>
    <div class="log" id="log">${jobs.map((j, i) => `<div class="c${i ? '' : ' open'}"><h3><button aria-expanded="${!i}" aria-controls="job${i}"><span class="dot"></span>
      <span class="ti">${esc(j.company)}<small>${esc([j.role, j.place].filter(Boolean).join(' · '))}</small></span><span class="hs">${esc(j.when)}${j.current ? '<b>Now</b>' : ''}</span></button></h3>
      <div class="bd" id="job${i}"><div><div class="bd-in">${j.intro ? `<p class="in-t">${rich(j.intro)}</p>` : ''}${list(j.points).length ? `<ul class="pts">${list(j.points).map(b => `<li>${rich(b)}</li>`).join('')}</ul>` : ''}${chips(j.tags)}</div></div></div></div>`).join('')}</div>
  </div>
  ${edu.length ? `<div class="edu"><h3 class="sub-h">${esc(c.journey.educationHeading)}</h3><div class="rows">${edu.map(e => `<div class="row"><span class="rk">${esc(e.degree)}</span><span class="rn">${esc([e.school, e.place].filter(Boolean).join(', '))}</span><span class="ry"><b>${esc(e.score)}</b>${esc(e.when)}</span></div>`).join('')}</div></div>` : ''}
</div></section>`;
}

function stack(c) {
  const caps = shown(c.capabilities), sk = shown(c.skills).filter(g => list(g.items).length), sc = scenes(c), term = sc.length ? list(sc[0].lines) : [];
  return `<section class="cap" id="stack" data-sec><div class="wrap">
  ${h2(c.stack.heading)}
  ${caps.length ? `<div class="cap-grid">${caps.map(x => `<div class="lit"><h3>${esc(x.title)}</h3><p>${rich(x.text)}</p></div>`).join('')}</div>` : ''}
  ${sk.length ? `<div class="sk"><div>${sk.map(g => `<div class="sk-g"><h3>${esc(g.group)}</h3><ul class="keys">${list(g.items).map(n => { const m = mark(n); return `<li${m ? '' : ' class="nk"'}>${m || NODE}<span>${esc(n)}</span></li>`; }).join('')}</ul></div>`).join('')}</div>
    <div class="globe" id="globe" aria-hidden="true"><canvas></canvas><span class="hint">drag to spin</span></div></div>` : ''}
  ${sc.length > 1 ? `<div class="tabs" id="tabs" role="group" aria-label="Terminal demos">${sc.map((s, i) => `<button data-i="${i}" aria-pressed="${!i}">${esc(s.name || s.title || `Demo ${i + 1}`)}</button>`).join('')}</div>` : ''}
  ${term.length ? `<div class="term lit"><header aria-hidden="true"><i></i><i></i><i></i><span id="termTitle">${esc(sc[0].title)}</span></header><pre id="term">${term.map(t => `<span class="${/^\$|\d/.test(t) ? 'p' : 'd'}">${esc(t)}</span>`).join('\n')}</pre></div>` : ''}
</div></section>`;
}

export function projectDetail(p, i, n) {
  const code = url(p.code), live = url(p.live);
  return `<div><p class="sub">${pad(i + 1)} / ${pad(n)} · ${esc(p.subtitle)}</p><h3>${esc(p.title)}</h3><p class="dt">${rich(p.text)}</p>${chips(p.tags)}
  ${code || live ? `<div class="mact">${live ? `<a class="btn f" href="${live}"${ext(live)}>Open live ${UR}</a>` : ''}${code ? `<a class="btn${live ? '' : ' f'}" href="${code}"${ext(code)}>View source ${UR}</a>` : ''}</div>` : ''}</div>
  ${list(p.stats).length ? `<div class="mstats">${list(p.stats).map(s => `<div><strong>${esc(s.value)}</strong>${esc(s.label)}</div>`).join('')}</div>` : ''}`;
}

function projects(c) {
  const ps = shown(c.projects), n = ps.length;
  if (!n) return '';
  return `<section class="proj" id="projects" data-sec>
  <div class="wrap proj-head">${h2(c.projectsIntro.heading)}<p>${rich(c.projectsIntro.text)}</p></div>
  <div class="stage" id="stage" role="group" aria-roledescription="carousel" aria-label="Projects" tabindex="0">${ps.map((p, i) => {
    const img = url(p.image), s = list(p.stats)[0];
    return `<button class="pg" tabindex="-1" data-i="${i}" aria-label="${esc(p.title)}"><span class="face${img ? ' has-img' : ''}">
      ${img ? `<img src="${img}" alt="" loading="lazy" decoding="async">` : ''}
      <span class="top"><span>${pad(i + 1)} / ${pad(n)}</span>${p.badge ? `<b>${esc(p.badge)}</b>` : ''}</span>
      <span class="glyph">${!img && s ? `${esc(s.value)}<small>${esc(s.label)}</small>` : ''}</span>
      <span class="pt">${esc(p.title)}</span><span class="sub">${esc(p.subtitle)}</span></span></button>`;
  }).join('')}</div>
  <div class="ctl"><button id="prev" aria-label="Previous project">${icon('M13 8H3M7.5 3.5L3 8l4.5 4.5')}</button><span class="cnt" id="cnt">01 / ${pad(n)}</span><button id="next" aria-label="Next project">${icon('M3 8h10M8.5 3.5L13 8l-4.5 4.5')}</button></div>
  <div class="wrap"><article class="detail lit" id="detail" aria-live="polite">${projectDetail(ps[0], 0, n)}</article></div>
</section>`;
}

function wins(c) {
  const a = shown(c.awards), k = shown(c.certificates), w = c.wins;
  const q = list(c.layout).some(s => s.id === 'quotes') ? [] : shown(c.quotes);   // older content has no quotes section
  if (!a.length && !k.length && !q.length) return '';
  const link = (u, t) => { u = url(u); return u ? `<a href="${u}"${ext(u)}>${t} ${UR}</a>` : t; };
  return `<section class="res" id="wins" data-sec><div class="wrap">${h2(w.heading)}
  <div class="two">
    ${a.length ? `<div><h3 class="sub-h">${esc(w.awardsHeading)}</h3><div class="rows">${a.map(x => `<div class="row"><span class="rk">${esc(x.rank)}</span><span class="rn">${link(x.link, esc(x.name))}</span><span class="ry">${esc(x.when)}</span></div>`).join('')}</div></div>` : ''}
    ${k.length ? `<div><h3 class="sub-h">${esc(w.certificatesHeading)}</h3><ul class="cert">${k.map(x => `<li><span class="cn">${link(x.link, esc(x.name))}</span><span class="ci">${esc(x.issuer)}</span></li>`).join('')}</ul></div>` : ''}
  </div>
  ${q.length ? `<div class="quotes"><h3 class="sub-h">${esc(w.quotesHeading)}</h3>${q.map(x => `<blockquote class="lit"><p>${rich(x.text)}</p>${x.by ? `<cite>${esc(x.by)}</cite>` : ''}</blockquote>`).join('')}</div>` : ''}
</div></section>`;
}

// All quotes share one grid cell, so changing the quote never moves the page.
function quotes(c) {
  const q = shown(c.quotes), t = c.quotesIntro || {};
  if (!q.length) return '';
  return `<section class="void" id="quotes" data-sec><canvas id="hole" aria-hidden="true"></canvas><div class="wrap">
  ${t.heading ? h2(t.heading) : ''}${t.text ? `<p class="about">${rich(t.text)}</p>` : ''}
  <div class="void-gap" id="holeSpot"></div>
  <div class="q-stack" id="quoteStack">${q.map((x, i) => `<blockquote class="q${i ? '' : ' on'}"><p>${rich(x.text)}</p>${x.by ? `<cite>${esc(x.by)}</cite>` : ''}</blockquote>`).join('')}</div>
  ${q.length > 1 ? `<div class="ctl"><button id="qPrev" aria-label="Previous quote">${icon('M13 8H3M7.5 3.5L3 8l4.5 4.5')}</button><button id="qPlay" aria-label="Pause quotes"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="pa" d="M5.5 3v10M10.5 3v10"/><path class="pl" d="M5 3l8 5-8 5z"/></svg></button><button id="qNext" aria-label="Next quote">${icon('M3 8h10M8.5 3.5L13 8l-4.5 4.5')}</button></div>` : ''}
  ${t.clock ? '<p class="miller" id="miller">1 hour on Miller\'s planet is 7 years on Earth.</p>' : ''}
</div></section>`;
}

function card(x) {
  const u = url(x.link), img = url(x.image);
  return `<article class="card lit">${img ? `<img src="${img}" alt="" loading="lazy" decoding="async">` : ''}${x.when ? `<span class="w">${esc(x.when)}</span>` : ''}<h3>${esc(x.title)}</h3>${x.subtitle ? `<span class="s">${esc(x.subtitle)}</span>` : ''}${x.text ? `<p>${rich(x.text)}</p>` : ''}${list(x.points).length ? `<ul class="pts">${list(x.points).map(b => `<li>${rich(b)}</li>`).join('')}</ul>` : ''}${chips(x.tags)}${u ? `<a class="go" href="${u}"${ext(u)}>Open ${UR}</a>` : ''}</article>`;
}
function extra(c) {
  return shown(c.extra).map((s, i) => `<section class="extra" id="extra${i || ''}" data-sec="extra"><div class="wrap">${h2(s.title)}${s.text ? `<p class="about">${rich(s.text)}</p>` : ''}
  ${s.style === 'cards' ? `<div class="cards">${list(s.items).map(card).join('')}</div></div></section>` : `<div class="rows">${list(s.items).map(x => { const u = url(x.link); return `<div class="row"><span class="rk">${u ? `<a href="${u}"${ext(u)}>${esc(x.title)} ${UR}</a>` : esc(x.title)}</span><span class="rn">${esc(x.subtitle)}${x.text ? `<small>${rich(x.text)}</small>` : ''}</span><span class="ry">${esc(x.when)}</span></div>`; }).join('')}</div></div></section>`}`).join('');
}

function contact(c, year) {
  return `<section class="contact" id="contact" data-sec><div class="wrap">${c.contact.ship ? '<div class="ship" id="ship" aria-hidden="true"><canvas></canvas><span class="hint">tap to match its spin</span></div>' : ''}${h2(c.contact.heading)}<p class="l">${rich(c.contact.text)}</p>
  <div class="links">${shown(c.links).map(l => { const u = url(l.url); return u ? `<a href="${u}"${ext(u)}>${esc(l.label)} <span>${UR}</span></a>` : ''; }).join('')}</div>
  <footer><span>© ${year} ${esc(c.profile.name)}</span><span>${esc(c.profile.footer)}</span></footer></div></section>`;
}

const SECTIONS = { journey, stack, projects, wins, quotes, extra, contact };

export function renderBody(c, find = () => '', year = new Date().getFullYear()) {
  logo = find;
  const on = list(c.layout).filter(s => s.show && SECTIONS[s.id]).map(s => ({ ...s, html: SECTIONS[s.id](c, year) })).filter(s => s.html);
  const cv = url(c.profile.resumeLink) || url(c.profile.resume), get = ext(cv) || ' download', th = themeOf(c);
  return `<a class="skip" href="#main">Skip to content</a><div class="prog" id="prog"></div>
<header class="bar">
  <a href="#home" class="logo">${esc(c.profile.logo)}<i>_</i></a>
  <nav class="nav" id="nav" aria-label="Primary"><a href="#home" data-s="home">Home</a>${on.map(s => `<a href="#${s.id}" data-s="${s.id}">${esc(s.nav)}</a>`).join('')}${cv ? `<a class="nav-cv" href="${cv}"${get}>Résumé ${ext(cv) ? UR : DOWN}</a>` : ''}</nav>
  <div class="end">
    ${hasPicker(c) ? `<div class="thm" id="thm"><button aria-expanded="false" aria-controls="thmList" aria-label="Colour theme"><span class="dotc"></span></button><ul id="thmList">${Object.entries(THEMES).map(([id, t]) => `<li><button data-t="${id}" aria-pressed="${id === th}"><span class="dotc" style="--a:${t.acc};--b:${t.acc2}"></span>${t.name}</button></li>`).join('')}</ul></div>` : ''}
    <button class="snd" id="snd" aria-pressed="false" aria-label="Sound effects"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6h3l4-3v10l-4-3H2z"/><path class="w" d="M11.5 5.5v5M14 4v8"/><path class="x" d="M11 6l4 4M15 6l-4 4"/></svg></button>
    ${cv ? `<a class="cv" href="${cv}"${get}>Résumé ${ext(cv) ? UR : DOWN}</a>` : ''}
    <button class="menu" id="menu" aria-expanded="false" aria-controls="nav">Menu</button>
  </div>
</header>
<main id="main">${hero(c)}${on.map(s => s.html).join('\n')}</main>`;
}

// The small part of the content that the page's script needs.
export const clientData = c => ({
  name: c.profile.name, wide: c.profile.nameWide, narrow: c.profile.nameNarrow, roles: list(c.profile.roles),
  scenes: scenes(c).map(s => ({ title: s.title, lines: list(s.lines) })), skills: shown(c.skills).map(g => list(g.items)), projects: shown(c.projects),
});
