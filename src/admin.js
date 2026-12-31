// The editor. Every form below is described by SCHEMA, so a new field is one line.
const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k in n && k !== 'list') n[k] = v; else n.setAttribute(k, v);
  n.append(...kids.flat().filter(k => k != null && k !== false)); return n;
};
const svg = d => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 18 18" aria-hidden="true"><path d="${d}"/></svg>`; return t.content.firstChild; };
const I = { up: 'M9 14V4M5 8l4-4 4 4', down: 'M9 4v10M5 10l4 4 4-4', copy: 'M6 6h8v8H6zM12 6V3H3v9h3', del: 'M3 5h12M7 5V3h4v2M5 5l.7 10h6.6L13 5', x: 'M4.5 4.5l9 9M13.5 4.5l-9 9', eye: 'M2 9s2.5-4.5 7-4.5S16 9 16 9s-2.5 4.5-7 4.5S2 9 2 9zM9 7.2a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6', off: 'M2 9s2.5-4.5 7-4.5S16 9 16 9s-2.5 4.5-7 4.5S2 9 2 9zM3 15L15 3' };
const clone = o => structuredClone(o);

/* ---------- what can be edited ---------- */
const T = (k, label, o = {}) => ({ k, label, type: 'text', ...o }), A = (k, label, help) => T(k, label, { type: 'area', help });
const LINES = (k, label, help = 'One per line.') => T(k, label, { type: 'lines', help }), TAGS = (k, label) => T(k, label, { type: 'tags', help: 'Separate with commas.' });
const BOLD = 'Put **two stars** around words to make them stand out.', OUT = 'Words inside *single stars* are drawn as an outline. Press Enter for a new line.';
const LINK = T('link', 'Link', { help: 'Optional. A web address, such as a certificate page.' });
const LIST = (k, one, title, sub, fields, blank) => ({ k, type: 'list', one, title, sub, fields, blank });
const SCHEMA = [
  { id: 'profile', name: 'Profile', sec: 'home', help: 'Your name, the line that types itself, and the numbers under it.', parts: [
    { at: 'profile', fields: [T('name', 'Full name'), T('nameWide', 'Name in 3D, on computers', { type: 'area', help: 'Press Enter to split a long name over two lines.' }), T('nameNarrow', 'Name in 3D, on phones', { type: 'area', help: 'Press Enter to split a long name over two lines.' }), T('logo', 'Name in the top bar'), T('tag', 'Line above the name'), LINES('roles', 'Lines that type themselves'), { k: 'facts', label: 'Numbers under the name', type: 'pairs' }, TAGS('tools', 'Floating tool labels'), T('resume', 'Résumé (PDF)', { type: 'file', accept: '.pdf', help: 'Visitors download this from the top bar. Your phone number is public if it is in the PDF.' }), T('footer', 'Footer text')] },
    { at: 'contact', title: 'Contact section', fields: [T('heading', 'Heading', { type: 'area', help: OUT }), A('text', 'Text', BOLD), T('ship', 'Show the spinning spacecraft', { type: 'check' })] },
    { list: LIST('links', 'link', 'label', 'url', [T('label', 'Name'), T('url', 'Address', { help: 'https://… or mailto:you@example.com' })], { label: '', url: '' }), title: 'Contact links' },
  ] },
  { id: 'experience', name: 'Experience', sec: 'journey', help: 'Newest first. A new entry goes to the top.', parts: [
    { list: LIST('experience', 'experience', 'company', 'role', [T('company', 'Company or organisation'), T('role', 'Role'), T('place', 'Place', { half: 1 }), T('when', 'Dates', { half: 1, ph: 'Jan 2027 – Present' }), T('current', 'I work here now', { type: 'check' }), A('intro', 'Short intro', 'Optional.'), LINES('points', 'What you did', 'One point per line. ' + BOLD), TAGS('tags', 'Tools and skills')], { company: '', role: '', place: '', when: '', current: false, intro: '', points: [], tags: [] }) },
    { at: 'journey', title: 'Section text', fields: [T('heading', 'Heading', { type: 'area', help: OUT }), A('about', 'About you', BOLD)] },
  ] },
  { id: 'education', name: 'Education', sec: 'journey', help: 'Hidden entries stay here but do not show on the site.', parts: [
    { list: LIST('education', 'education', 'degree', 'school', [T('degree', 'Degree or course'), T('school', 'School or college'), T('place', 'Place', { half: 1 }), T('when', 'Dates', { half: 1 }), T('score', 'Score')], { degree: '', school: '', place: '', when: '', score: '' }) },
    { at: 'journey', title: 'Section text', fields: [T('educationHeading', 'Heading')] },
  ] },
  { id: 'projects', name: 'Projects', sec: 'projects', help: 'Newest first. A new project goes to the front of the carousel.', parts: [
    { list: LIST('projects', 'project', 'title', 'subtitle', [T('title', 'Name'), T('subtitle', 'One line about it'), T('badge', 'Badge', { half: 1, ph: 'Winner' }), A('text', 'Description', BOLD), { k: 'stats', label: 'Numbers', type: 'pairs', help: 'The first one is shown large on the card.' }, TAGS('tags', 'Tools and skills'), T('code', 'Code link', { half: 1, ph: 'https://github.com/…' }), T('live', 'Live link', { half: 1, ph: 'https://…' }), T('image', 'Screenshot', { type: 'file', accept: 'image/png,image/jpeg,image/webp', help: 'Optional. Replaces the large number on the card.' })], { title: '', subtitle: '', badge: '', text: '', stats: [], tags: [], code: '', live: '', image: '' }) },
    { at: 'projectsIntro', title: 'Section text', fields: [T('heading', 'Heading', { type: 'area', help: OUT }), A('text', 'Text', BOLD)] },
  ] },
  { id: 'skills', name: 'Skills', sec: 'stack', help: 'These fill both the list and the spinning globe.', parts: [
    { list: LIST('skills', 'skill group', 'group', g => (g.items || []).join(', '), [T('group', 'Group name'), TAGS('items', 'Skills')], { group: '', items: [] }), title: 'Skill groups' },
    { list: LIST('capabilities', 'box', 'title', 'text', [T('title', 'Title'), A('text', 'Text', BOLD)], { title: '', text: '' }), title: 'What I work on' },
    { at: 'stack', title: 'Heading and terminal', fields: [T('heading', 'Heading', { type: 'area', help: OUT }), T('terminalTitle', 'Terminal title'), LINES('terminal', 'Terminal lines', 'One per line. Start a command with $. Leave empty to remove the terminal.')] },
  ] },
  { id: 'wins', name: 'Awards & certificates', sec: 'wins', help: '', parts: [
    { list: LIST('awards', 'award', 'name', 'rank', [T('rank', 'Result', { half: 1, ph: 'Winner' }), T('when', 'Year', { half: 1 }), T('name', 'What it was for'), LINK], { rank: '', name: '', when: '', link: '' }), title: 'Awards' },
    { list: LIST('certificates', 'certificate', 'name', 'issuer', [T('name', 'Certificate'), T('issuer', 'Given by'), LINK], { name: '', issuer: '', link: '' }), title: 'Certificates' },
    { at: 'wins', title: 'Section text', fields: [T('heading', 'Heading', { type: 'area', help: OUT }), T('awardsHeading', 'Awards heading'), T('certificatesHeading', 'Certificates heading')] },
  ] },
  { id: 'quotes', name: 'Quotes', sec: 'quotes', help: 'Shown one at a time under the black hole.', parts: [
    { list: LIST('quotes', 'quote', 'text', 'by', [A('text', 'Quote', BOLD), T('by', 'Film, book or person')], { text: '', by: '' }) },
    { at: 'quotesIntro', title: 'Section text', fields: [T('heading', 'Heading', { type: 'area', help: OUT }), A('text', 'Text', BOLD), T('clock', 'Show the Miller\'s planet clock', { type: 'check' })] },
  ] },
  { id: 'extra', name: 'Extra sections', sec: 'extra', help: 'For anything that has no place above: publications, volunteering, talks.', parts: [
    { list: LIST('extra', 'section', 'title', s => `${(s.items || []).length} entries`, [T('title', 'Heading', { type: 'area', help: OUT }), A('text', 'Text', 'Optional.'), { k: 'items', label: 'Entries', type: 'sub', list: LIST('items', 'entry', 'title', 'subtitle', [T('title', 'Title'), T('subtitle', 'Details'), T('when', 'Date'), A('text', 'More text', 'Optional.'), LINK], { title: '', subtitle: '', when: '', text: '', link: '' }) }], { title: '', text: '', items: [] }) },
  ] },
  { id: 'page', name: 'Page & menu', sec: 'home', help: 'The order of the sections, their names in the menu, and how the site looks in Google and shared links.', parts: [
    { list: { ...LIST('layout', 'section', 'nav', '', [T('nav', 'Name in the menu')], null), show: 1 }, title: 'Sections' },
    { at: 'site', title: 'Search and sharing', fields: [T('title', 'Page title'), A('description', 'Description', 'One or two sentences.')] },
  ] },
];

/* ---------- state ---------- */
let saved, draft, sha, local = false, tab = 'profile', files = {}, timer, openCard = null, busy = false;
const KEY = 'portfolio-draft', read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const dirty = () => JSON.stringify(draft) !== JSON.stringify(saved);
const uploads = () => { const t = JSON.stringify(draft); return Object.entries(files).filter(([p]) => t.includes(`"/${p}"`)); };
function changed() {
  clearTimeout(timer);
  const d = dirty();
  $('#publish').disabled = $('#discard').disabled = !d || busy;
  $('#state').textContent = busy ? 'Publishing…' : d ? 'You have changes that are not published' : 'Everything is published';
  try { d ? localStorage.setItem(KEY, JSON.stringify({ draft, sha })) : localStorage.removeItem(KEY); } catch {}
  timer = setTimeout(refresh, 500);
}
function refresh() { try { $('#frame').contentWindow.location.reload(); } catch {} }
// The preview frame asks for this. Files that are not published yet are swapped for local copies.
window.portfolioDraft = () => { let t = JSON.stringify(draft); for (const [p, f] of Object.entries(files)) t = t.replaceAll(`"/${p}"`, `"${f.url}"`); return JSON.parse(t); };
function showSection(sec) { try { const w = $('#frame').contentWindow, n = w.document.getElementById(sec); if (n) w.scrollTo(0, n.offsetTop); } catch {} }
function toast(msg, o = {}) {
  const t = $('#toast'), b = el('div', { className: o.bad ? 'bad' : '' }, el('span', {}, msg), o.act && el('button', { onclick: () => { o.run(); t.replaceChildren(); } }, o.act));
  t.replaceChildren(b); clearTimeout(toast.t); toast.t = setTimeout(() => t.replaceChildren(), o.act || o.bad ? 9000 : 4500);
}

/* ---------- fields ---------- */
let uid = 0;
function field(f, obj) {
  const id = 'f' + ++uid, set = v => { obj[f.k] = v; changed(); }, help = f.help && el('small', { id: id + 'h' }, f.help);
  const wrap = (...k) => el('div', { className: 'f' }, el('label', { htmlFor: id }, f.label), ...k, help);
  const base = { id, ...(help && { 'aria-describedby': id + 'h' }) };
  if (f.type === 'check') return el('label', { className: 'chk' }, el('input', { type: 'checkbox', checked: !!obj[f.k], onchange: e => set(e.target.checked) }), f.label);
  if (f.type === 'area') return wrap(el('textarea', { ...base, rows: 2, value: obj[f.k] ?? '', oninput: e => set(e.target.value) }));
  if (f.type === 'lines') return wrap(el('textarea', { ...base, rows: 4, value: (obj[f.k] || []).join('\n'), oninput: e => set(e.target.value.split('\n').map(s => s.trim()).filter(Boolean)) }));
  if (f.type === 'tags') return wrap(el('textarea', { ...base, rows: 1, value: (obj[f.k] || []).join(', '), oninput: e => set(e.target.value.split(/[,\n]/).map(s => s.trim()).filter(Boolean)) }));
  if (f.type === 'pairs') return pairs(f, obj);
  if (f.type === 'file') return fileField(f, obj, help);
  if (f.type === 'sub') return el('div', { className: 'f' }, listEditor(f.list, obj, f.label));
  return wrap(el('input', { ...base, type: 'text', value: obj[f.k] ?? '', placeholder: f.ph || '', oninput: e => set(e.target.value) }));
}
function fields(fs, obj) {
  const out = []; let row = null;
  for (const f of fs) { if (f.half) { if (!row) out.push(row = el('div', { className: 'two' })); row.append(field(f, obj)); } else { row = null; out.push(field(f, obj)); } }
  return out;
}
function pairs(f, obj) {
  const box = el('div', { className: 'f' }), a = obj[f.k] ||= [];
  const draw = () => box.replaceChildren(el('span', { className: 'lab' }, f.label), ...a.map((p, i) => el('div', { className: 'pair' },
    el('input', { type: 'text', value: p.value, placeholder: '95%', 'aria-label': 'Number', oninput: e => { p.value = e.target.value; changed(); } }),
    el('input', { type: 'text', value: p.label, placeholder: 'what it means', 'aria-label': 'What it means', oninput: e => { p.label = e.target.value; changed(); } }),
    el('button', { className: 'i', title: 'Remove', 'aria-label': 'Remove number', onclick: () => { a.splice(i, 1); draw(); changed(); } }, svg(I.x)))),
    el('div', {}, el('button', { className: 'b', onclick: () => { a.push({ value: '', label: '' }); draw(); changed(); box.querySelectorAll('.pair:last-of-type input')[0]?.focus(); } }, 'Add number')), f.help ? el('small', {}, f.help) : '');
  draw(); return box;
}
function fileField(f, obj, help) {
  const box = el('div', { className: 'f' });
  const draw = () => {
    const v = obj[f.k], key = v?.slice(1), pick = el('input', { type: 'file', accept: f.accept, hidden: true, onchange: async e => { try { const n = await addFile(e.target.files[0]); if (n) { obj[f.k] = '/' + n; draw(); changed(); } } catch (x) { toast(x.message, { bad: 1 }); } } });
    const isImg = v && !/\.pdf$/.test(v);
    box.replaceChildren(el('span', { className: 'lab' }, f.label), el('div', { className: 'file' }, isImg ? el('img', { src: files[key]?.url || v, alt: '' }) : '', el('span', {}, v ? v.split('/').pop() : 'No file yet'), pick,
      el('button', { className: 'b', onclick: () => pick.click() }, v ? 'Replace' : 'Choose file'), v ? el('button', { className: 'b', onclick: () => { obj[f.k] = ''; draw(); changed(); } }, 'Remove') : ''), help || '');
  };
  draw(); return box;
}
async function addFile(file) {
  if (!file) return;
  let blob = file, ext = 'pdf';
  if (file.type !== 'application/pdf') {                                   // shrink pictures so the site stays fast
    const bmp = await createImageBitmap(file).catch(() => { throw new Error('That picture could not be read. Use a PNG, JPG or WebP file.'); });
    const k = Math.min(1, 1200 / bmp.width, 1200 / bmp.height), c = el('canvas', { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    blob = await new Promise(r => c.toBlob(r, 'image/webp', .82)); ext = 'webp';
    if (blob.type !== 'image/webp') { blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .85)); ext = 'jpg'; }
  }
  const total = uploads().reduce((n, [, f]) => n + f.size, 0) + blob.size;
  if (total > 3e6) throw new Error(blob.size > 3e6 ? 'That file is over 3 MB. Use a smaller one.' : 'Publish what you have first, then add this file.');
  const name = (file.name.replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'file').slice(0, 50);
  const path = `uploads/${name}-${Date.now().toString(36)}.${ext}`;
  const data = await new Promise((r, j) => { const fr = new FileReader(); fr.onload = () => r(fr.result.split(',')[1]); fr.onerror = j; fr.readAsDataURL(blob); });
  files[path] = { data, size: blob.size, url: URL.createObjectURL(blob) };
  return path;
}

/* ---------- lists: add, edit, hide, move, copy, delete ---------- */
function listEditor(L, parent, title) {
  const box = el('section', { className: 'grp' }), a = parent[L.k] ||= [], One = L.one[0].toUpperCase() + L.one.slice(1);
  const txt = (o, k) => (typeof k === 'function' ? k(o) : o[k]) || '';
  const btn = (d, label, fn, o = {}) => el('button', { className: 'i' + (o.opt ? ' opt' : ''), title: label, 'aria-label': label, disabled: !!o.off, onclick: fn }, svg(d));
  const act = fn => { fn(); draw(); changed(); };
  function draw() {
    box.replaceChildren(el('div', { className: 'h' }, el('h3', {}, title || ''), L.blank ? el('button', { className: 'b main', onclick: () => { const o = { ...clone(L.blank), ...(L.k !== 'items' && { hidden: false }) }; act(() => { a.unshift(o); openCard = o; }); box.querySelector('.bd input,.bd textarea')?.focus(); } }, `Add ${L.one}`) : ''),
      ...a.map((o, i) => {
        const open = openCard === o, off = L.show ? !o.show : o.hidden, name = el('b', {}), sub = el('span', {});
        const head = () => { name.textContent = txt(o, L.title).replace(/[*\n]+/g, ' ').trim() || `New ${L.one}`; sub.textContent = (off ? 'Hidden. ' : '') + (L.sub ? txt(o, L.sub) : ''); }; head();
        const bd = open && el('div', { className: 'bd', oninput: head, onchange: head }, fields(L.fields, o));
        return el('article', { className: 'card' + (off ? ' off' : '') }, el('div', { className: 'hd' },
          el('button', { className: 'name', 'aria-expanded': String(open), onclick: () => { openCard = open ? (L.k === 'items' ? parent : null) : o; if (L.k === 'items') sub2(o, open); else render(); } }, name, sub),
          L.k === 'items' ? '' : btn(off ? I.off : I.eye, off ? 'Show on the site' : 'Hide from the site', () => act(() => { if (L.show) o.show = !o.show; else o.hidden = !o.hidden; })),
          btn(I.up, 'Move up', () => act(() => a.splice(i - 1, 0, a.splice(i, 1)[0])), { off: !i }), btn(I.down, 'Move down', () => act(() => a.splice(i + 1, 0, a.splice(i, 1)[0])), { off: i === a.length - 1 }),
          L.blank ? btn(I.copy, 'Make a copy', () => act(() => a.splice(i + 1, 0, clone(o))), { opt: 1 }) : '',
          L.blank ? btn(I.del, `Delete ${L.one}`, () => { act(() => a.splice(i, 1)); toast(`${One} deleted.`, { act: 'Undo', run: () => act(() => a.splice(Math.min(i, a.length), 0, o)) }); }) : ''), bd || '');
      }), a.length ? '' : el('p', { className: 'empty' }, `Nothing here yet. Add your first ${L.one}.`));
  }
  // entries inside an extra section open on their own, without closing the section around them
  function sub2(o, open) { openCard = open ? null : o; draw(); openCard = parent; if (!open) box.querySelector('.bd input')?.focus(); }
  draw(); return box;
}

/* ---------- screen ---------- */
function render() {
  const t = SCHEMA.find(s => s.id === tab), form = $('#form'), y = form.scrollTop;
  $('#tabs').replaceChildren(...SCHEMA.map(s => el('button', { 'aria-current': String(s.id === tab), onclick: () => { tab = s.id; openCard = null; form.scrollTop = 0; render(); showSection(s.sec); } }, s.name)));
  form.replaceChildren(el('h2', {}, t.name), el('p', {}, t.help), ...t.parts.map(p => p.list ? listEditor(p.list, draft, p.title) : el('section', { className: 'grp' }, p.title ? el('h3', {}, p.title) : '', fields(p.fields, draft[p.at]))));
  form.scrollTop = y;
}
async function api(method, path, body) {
  const r = await fetch('/api/' + path, { method, credentials: 'same-origin', headers: body && { 'content-type': 'application/json' }, body: body && JSON.stringify(body) }).catch(() => { throw Object.assign(new Error('No connection. Your changes are kept on this device.'), { status: 0 }); });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || (r.status === 413 ? 'These files are too large to publish together.' : 'Something went wrong. Try again.')), { status: r.status, missing: j.missing });
  return j;
}
function gate(...kids) { $('#editor').hidden = true; $('#gate').hidden = false; $('#gate').replaceChildren(el('div', { className: 'box' }, ...kids)); }
function login(msg = '') {
  const err = el('p', { className: 'err', role: 'alert' }, msg), inp = el('input', { type: 'password', id: 'pw', autocomplete: 'current-password', required: true });
  gate(el('h1', {}, 'Edit your portfolio'), el('p', {}, 'Enter the password you set in Vercel.'), el('form', { onsubmit: async e => { e.preventDefault(); err.textContent = ''; const b = e.target.querySelector('button'); b.disabled = true; try { await api('POST', 'login', { password: inp.value }); await open(); } catch (x) { if (x.missing) return setup(x.missing); err.textContent = x.message; inp.select(); } b.disabled = false; } }, el('label', { htmlFor: 'pw' }, 'Password'), inp, el('button', { className: 'b main' }, 'Sign in'), err));
  inp.focus();
}
const setup = m => gate(el('h1', {}, 'One step left'), el('p', {}, 'The editor needs these settings in Vercel, under Settings, then Environment Variables:'), el('ul', {}, m.map(x => el('li', {}, x))), el('p', {}, 'Add them, then redeploy. The README explains each one.'));

async function open() {
  let r;
  try { r = await api('GET', 'content'); } catch (e) { if (e.status === 401) return login(); if (e.missing) return setup(e.missing); return gate(el('h1', {}, 'The editor can\'t open'), el('p', {}, e.message), el('p', {}, el('button', { className: 'b', onclick: () => location.reload() }, 'Try again'))); }
  saved = r.content; saved.quotesIntro ||= { heading: 'Lines I *keep*', text: '' }; sha = r.sha; local = r.local;
  if (!draft) {
    draft = clone(saved); const d = read();
    if (d?.draft && JSON.stringify(d.draft) !== JSON.stringify(saved)) {
      if (d.sha === sha) { draft = clean(d.draft); draft.quotesIntro ||= clone(saved.quotesIntro); toast('Your unpublished changes are back.'); }
      else toast('Unpublished changes were found, but the site has changed since.', { act: 'Use them', run: () => { draft = clean(d.draft); draft.quotesIntro ||= clone(saved.quotesIntro); render(); changed(); } });
    }
  }
  $('#gate').hidden = true; $('#editor').hidden = false;
  render(); const keep = read(); changed(); if (keep && !dirty()) try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch {}
  $('#frame').src = '/?preview';
}
// A picked file does not survive closing the tab, so an old draft falls back to the published one.
function clean(d) {
  const walk = (a, b) => { for (const k in a) if (a[k] && typeof a[k] === 'object') walk(a[k], b?.[k]); else if (typeof a[k] === 'string' && /^\/uploads\//.test(a[k]) && !files[a[k].slice(1)] && !JSON.stringify(saved).includes(`"${a[k]}"`)) { a[k] = typeof b?.[k] === 'string' && b[k].startsWith('/uploads/') ? b[k] : ''; setTimeout(() => toast('A file you picked earlier was not published. Choose it again.', { bad: 1 })); } };
  walk(d, saved); return d;
}
$('#publish').onclick = async () => {
  busy = true; changed(); const sent = clone(draft);
  try {
    const r = await api('PUT', 'content', { content: sent, sha, files: uploads().map(([path, f]) => ({ path, data: f.data })) });
    saved = sent; sha = r.sha; toast(local ? 'Saved to content/content.json.' : 'Published. Your site updates in about a minute.');
  } catch (e) { if (e.status === 401) { busy = false; changed(); return login(e.message); } toast(e.message, { bad: 1 }); }
  busy = false; changed();
};
$('#discard').onclick = () => { const old = draft; draft = clone(saved); openCard = null; render(); changed(); toast('Changes discarded.', { act: 'Undo', run: () => { draft = old; render(); changed(); } }); };
$('#swap').onclick = () => { $('#swap').textContent = $('#editor').classList.toggle('see') ? 'Edit' : 'Preview'; };
addEventListener('beforeunload', e => { if (draft && dirty()) e.preventDefault(); });
open();
