// Behaviour for the pre-rendered page. No framework, no 3D library.
// The layout, carousel and sound effects build on Shri Harsan M's MIT-licensed
// portfolio (see LICENSE). The WebGL name, skills globe, star field and black hole are new here.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let data, detailHTML;

/* ---------- colours: every canvas reads the theme from the page's CSS ---------- */
const pal = {}, repaint = [];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), css3 = a => `rgb(${a.map(v => Math.round(clamp(v, 0, 1) * 255)).join(',')})`;
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
function readTheme() { const s = getComputedStyle(document.documentElement); for (const k of ['bg', 'panel', 'fg', 'acc', 'acc2']) pal[k] = rgb(s.getPropertyValue('--' + k).trim()); $('meta[name=theme-color]')?.setAttribute('content', css3(pal.bg)); }
const onTheme = f => repaint.push(f);
function setTheme(id) {
  const go = () => { document.documentElement.dataset.theme = id; readTheme(); for (const f of repaint) try { f(); } catch (e) { console.error(e); } $$('#thm [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === id)); };
  document.startViewTransition && !reduce ? document.startViewTransition(go) : go();
}
function themeMenu() {
  const box = $('#thm'); if (!box) return;
  const b = $('button', box), open = o => { box.classList.toggle('open', o); b.setAttribute('aria-expanded', o); };
  $$('[data-t]', box).forEach(x => x.setAttribute('aria-pressed', x.dataset.t === document.documentElement.dataset.theme));
  b.onclick = () => { open(!box.classList.contains('open')); sfx.wood(); };
  $('ul', box).onclick = e => { const t = e.target.closest('[data-t]'); if (!t) return; setTheme(t.dataset.t); try { localStorage.setItem('theme', t.dataset.t); } catch {} open(false); b.focus(); sfx.orb(); };
  document.addEventListener('click', e => { if (!box.contains(e.target)) open(false); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { open(false); b.focus(); } });
}

/* ---------- sound: synthesised, off until switched on ---------- */
const sfx = (() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, out, noise, on = false, lastPop = 0;
  try { on = localStorage.getItem('sfx') === '1'; } catch {}
  function boot() {
    if (!AC) return;
    if (!ctx) {
      ctx = new AC(); out = ctx.createGain(); out.gain.value = .35; out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate * .4, ctx.sampleRate);
      const d = noise.getChannelData(0); let v = 0;
      for (let i = 0; i < d.length; i++) { if (i % 6 === 0) v = Math.random() * 2 - 1; d[i] = v; }
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function env(vol, at, dur) { const g = ctx.createGain(); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + .004); g.gain.exponentialRampToValueAtTime(.0001, at + dur); g.connect(out); return g; }
  function tone(type, f0, f1, dur, vol, delay = 0) { const at = ctx.currentTime + delay, o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); o.connect(env(vol, at, dur)); o.start(at); o.stop(at + dur + .02); }
  function hit(kind, freq, dur, vol, delay = 0) { const at = ctx.currentTime + delay, n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = noise; f.type = kind; f.frequency.value = freq; f.Q.value = 1.2; n.connect(f); f.connect(env(vol, at, dur)); n.start(at, Math.random() * .2); n.stop(at + dur + .02); }
  const play = fn => (...a) => { if (!on || !AC) return; boot(); if (ctx) fn(...a); };
  return {
    get on() { return on; },
    set(v) { on = v; try { localStorage.setItem('sfx', v ? '1' : '0'); } catch {} if (v) boot(); },
    pop: play(() => { const t = performance.now(); if (t - lastPop < 55) return; lastPop = t; const f = 280 + Math.random() * 420; tone('sine', f, f * 2.3, .07, .22); }),
    wood: play(() => { hit('bandpass', 1100, .06, .9); tone('square', 190, 120, .05, .16); }),
    stone: play(() => { hit('lowpass', 900, .13, 1); hit('bandpass', 2400, .05, .35, .02); }),
    chest: play(o => { hit('lowpass', 600, .16, .8); tone('sawtooth', o ? 90 : 170, o ? 170 : 80, .22, .1); }),
    orb: play(() => { tone('triangle', 1250, 1300, .1, .3); tone('triangle', 1875, 1960, .18, .22, .07); }),
    level: play(() => [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, .22, .11, i * .09))),
  };
})();

/* ---------- top bar, menu, links, reveal ---------- */
function chrome() {
  const prog = $('#prog'), nav = $('#nav'), menu = $('#menu'), navA = $$('a[data-s]', nav);
  let tick = 0;
  const upd = () => { tick = 0; prog.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; };
  addEventListener('scroll', () => { tick ||= requestAnimationFrame(upd); }, { passive: true }); upd();
  const secIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navA.forEach(a => a.classList.toggle('on', a.dataset.s === (e.target.dataset.sec || e.target.id))); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-sec]').forEach(el => secIO.observe(el));
  const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); };
  menu.onclick = () => setMenu(!nav.classList.contains('open'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  document.addEventListener('click', e => {
    if (!e.target.closest('#menu')) setMenu(false);
    if (e.target.closest('.cv,.nav-cv')) sfx.level();
    else if (e.target.closest('.links a,.btn')) sfx.orb();
    else if (e.target.closest('.nav a,.logo,#menu')) sfx.wood();
    const a = e.target.closest('a[href^="#"]'), t = a && document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault(); t.scrollIntoView(); t.tabIndex = -1; t.focus({ preventScroll: true });
  });
  const snd = $('#snd'), paint = () => snd.setAttribute('aria-pressed', sfx.on);
  snd.onclick = () => { sfx.set(!sfx.on); paint(); sfx.orb(); }; paint();
  $$('.lit').forEach(el => {
    el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px'); }, { passive: true });
    el.addEventListener('pointerleave', () => el.style.removeProperty('--mx'));
  });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));
}

/* ---------- hero: the name as a 3D block of lit spheres (raw WebGL) ----------
   Spheres rain down and settle in three layers. The block turns towards the
   pointer, spheres scatter away from it, and a click bursts the whole name.
   Positions are only re-uploaded while something moves; turning is a uniform. */
function heroName() {
  const hero = $('#home'), cv = $('#nameCanvas'), slot = $('#nameSlot');
  const gl = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return;
  const VS = 'attribute vec4 p;uniform vec2 v,c,r;uniform float s,w;varying float b,h;' +
    'void main(){float a=cos(r.x),d=sin(r.x),e=cos(r.y),g=sin(r.y);vec3 q=vec3(p.x*a+p.z*d,p.y,p.z*a-p.x*d);q=vec3(q.x,q.y*e-q.z*g,q.y*g+q.z*e);' +
    'float k=1300./max(200.,1300.-q.z);vec2 o=(c+q.xy*k)/v*2.-1.;gl_Position=vec4(o.x,-o.y,0.,1.);gl_PointSize=s*k;b=p.w*clamp(.55+k*.45,.3,1.25);h=clamp(p.x/w+.5,0.,1.);}';
  const FS = 'precision mediump float;uniform vec3 A,B;varying float b,h;void main(){vec2 d=gl_PointCoord*2.-1.;float r=dot(d,d);if(r>1.)discard;' +
    'float l=max(0.,dot(vec3(d.x,d.y,sqrt(1.-r)),vec3(-.42,-.52,.74)));float a=smoothstep(1.,.7,r);gl_FragColor=vec4(min(vec3(1.),mix(A,B,h)*b*(.3+.85*l)+pow(l,9.)*b*.3)*a,a);}';
  const prg = gl.createProgram();
  for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prg, s); }
  gl.linkProgram(prg);
  if (!gl.getProgramParameter(prg, gl.LINK_STATUS)) return;
  gl.useProgram(prg);
  const U = n => gl.getUniformLocation(prg, n), uv = U('v'), uc = U('c'), ur = U('r'), us = U('s'), uw = U('w'), uA = U('A'), uB = U('B'), loc = gl.getAttribLocation(prg, 'p');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  document.documentElement.classList.add('gl');

  const tint = () => { gl.uniform3fv(uA, pal.acc); gl.uniform3fv(uB, pal.acc2); }; tint();
  let N = 0, pos, home, vel, st, delay, W = 0, H = 0, dpr = 1, cx = 0, cy = 0, sw = 0, sh = 0, R = 3, t0 = 0, last = 0, raf = 0, live = true, fresh = false, moving = true, lastW = 0;
  const m = { x: 0, y: 0, in: false }, rot = [0, 0];

  function size() {
    W = hero.clientWidth; H = hero.clientHeight;
    dpr = clamp(Math.min(devicePixelRatio || 1, 2, Math.sqrt(4e6 / (W * H))), 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
    const a = hero.getBoundingClientRect(), b = slot.getBoundingClientRect();
    sw = b.width; sh = b.height; cx = b.left - a.left + sw / 2; cy = b.top - a.top + sh / 2;
    gl.uniform2f(uv, W, H); gl.uniform2f(uc, cx, cy); gl.uniform1f(uw, sw);
  }
  function build() {
    size(); lastW = W;
    const lines = String((sw < 700 ? data.narrow : data.wide) || data.name).split('\n').map(s => s.trim()).filter(Boolean);
    const o = document.createElement('canvas'), w = o.width = Math.ceil(sw), h = o.height = Math.ceil(sh), g = o.getContext('2d', { willReadFrequently: true });
    const face = px => `700 ${px}px "Space Grotesk",system-ui,sans-serif`;
    g.font = face(100);
    const widest = Math.max(1, ...lines.map(l => g.measureText(l).width));
    const fs = Math.min(100 * w * .9 / widest, h / lines.length * .95);
    g.font = face(fs); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * fs * 1.02));
    const step = Math.max(W < 700 ? 2.15 : 2.7, fs / 23), px = g.getImageData(0, 0, w, h).data, flat = [];
    for (let y = step / 2; y < h; y += step) for (let x = step / 2; x < w; x += step) if (px[((y | 0) * w + (x | 0)) * 4 + 3] > 128) flat.push(x - w / 2, y - h / 2);
    const layers = [[-1, .2], [0, .42], [1, 1.02]], per = flat.length / 2;       // back to front
    N = per * layers.length; R = step * .47;
    pos = new Float32Array(N * 4); home = new Float32Array(N * 3); vel = new Float32Array(N * 3); st = new Uint8Array(N); delay = new Float32Array(N);
    if (R < 2.2) layers[2][1] = 1.45;                                          // small spheres on phones need more light
    layers.forEach(([z, b], L) => { for (let i = 0; i < per; i++) {
      const k = L * per + i, hx = flat[i * 2], hy = flat[i * 2 + 1], hz = z * step * 2.1;
      home.set([hx, hy, hz], k * 3);
      if (reduce) { pos.set([hx, hy, hz, b], k * 4); st[k] = 2; }
      else { pos.set([hx + (Math.random() - .5) * 26, -cy - 30 - Math.random() * H * .3, hz + (Math.random() - .5) * 420, b], k * 4); delay[k] = (1 - (hy + h / 2) / h) * 1000 + Math.random() * 420; }
    } });
    gl.bufferData(gl.ARRAY_BUFFER, pos, gl.DYNAMIC_DRAW); gl.uniform1f(us, R * 2 * dpr);
    fresh = moving = true;
  }
  function step(dt, el) {
    let busy = el < 1500; const damp = Math.pow(.82, dt), px = m.x - cx, py = m.y - cy, near = m.in && Math.abs(px) < sw / 2 + 90 && Math.abs(py) < sh / 2 + 90;
    for (let k = 0; k < N; k++) {
      const a = k * 4, b = k * 3;
      if (st[k] === 0) { if (el < delay[k]) { busy = true; continue; } st[k] = 1; }
      if (st[k] === 1) {
        busy = true; vel[b + 1] += .62 * dt; pos[a + 1] += vel[b + 1] * dt; pos[a] += (home[b] - pos[a]) * .06 * dt; pos[a + 2] += (home[b + 2] - pos[a + 2]) * .06 * dt;
        if (pos[a + 1] >= home[b + 1]) { if (vel[b + 1] > 6) sfx.pop(); pos[a + 1] = home[b + 1]; vel[b + 1] *= -.38; if (Math.abs(vel[b + 1]) < 1.4) { st[k] = 2; vel[b + 1] = 0; } }
        continue;
      }
      if (near) {
        const dx = pos[a] - px, dy = pos[a + 1] - py, d2 = dx * dx + dy * dy;
        if (d2 < 7200) { const d = Math.sqrt(d2) || 1, f = (1 - d / 85) * 5 * dt; vel[b] += dx / d * f; vel[b + 1] += dy / d * f; vel[b + 2] += (k % 3 + 1) * f * 1.1; }
      }
      let e = 0;
      for (let i = 0; i < 3; i++) {
        const d = home[b + i] - pos[a + i]; vel[b + i] = (vel[b + i] + d * .065 * dt) * damp; pos[a + i] += vel[b + i] * dt; e += Math.abs(d) + Math.abs(vel[b + i]);
      }
      if (e > .06) busy = true;
    }
    return busy || near;
  }
  function frame(now) {
    const dt = clamp((now - last) / 16.667, .25, 3); last = now;
    if (fresh) { t0 = now; fresh = false; }
    if (moving && !reduce) { moving = step(dt, now - t0); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pos); }
    const amp = W < 700 ? .3 : .42;
    const ty = reduce ? .16 : m.in ? (m.x / W - .5) * amp * 1.7 : Math.sin((now - t0) * .00055) * amp * .62;
    const tx = reduce ? -.1 : m.in ? (m.y / H - .5) * -.62 : Math.cos((now - t0) * .0004) * .13;
    const k = reduce ? 1 : 1 - Math.pow(.94, dt); rot[0] += (ty - rot[0]) * k; rot[1] += (tx - rot[1]) * k;
    gl.uniform2f(ur, rot[0], rot[1]); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, N);
    raf = !reduce && live && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  const start = () => { if (!raf && live && N) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; m.in = true; moving = true; }, { passive: true });
  for (const t of ['pointerleave', 'pointercancel']) hero.addEventListener(t, () => { m.in = false; });
  hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') m.in = false; });
  slot.addEventListener('click', () => {                                  // burst outwards in 3D, then re-form
    if (reduce) return;
    for (let k = 0; k < N; k++) if (st[k] === 2) { const b = k * 3, a = Math.random() * 6.283, f = 12 + Math.random() * 40; vel[b] += Math.cos(a) * f; vel[b + 1] += Math.sin(a) * f; vel[b + 2] += (Math.random() - .35) * 95; }
    moving = true; sfx.stone();
  });
  onTheme(() => { tint(); if (reduce && N) frame(performance.now()); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (hero.clientWidth !== lastW) build(); else size(); start(); if (reduce) { cancelAnimationFrame(raf); raf = 0; frame(performance.now()); } }, 150); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  new IntersectionObserver(es => { live = es[0].isIntersecting; start(); }).observe(hero);
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); N = 0; document.documentElement.classList.remove('gl'); });
  const go = () => { build(); start(); };
  document.fonts ? document.fonts.load('700 100px "Space Grotesk"').then(go, go) : go();
}

function typedRoles() {
  const ph = data.roles, el = $('#role .t');
  if (reduce || ph.length < 2) return;
  let i = 0, j = ph[0].length, del = true;
  const tick = () => {
    const w = ph[i]; el.textContent = w.slice(0, j);
    if (!del && j === w.length) { del = true; return setTimeout(tick, 1700); }
    if (del && j === 0) { del = false; i = (i + 1) % ph.length; }
    j += del ? -1 : 1; setTimeout(tick, del ? 26 : 58);
  };
  setTimeout(tick, 2200);
}

/* ---------- journey accordion ---------- */
function journey() {
  const log = $('#log'); if (!log) return;
  log.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const c = b.closest('.c'), o = !c.classList.contains('open');
    $$('.c', log).forEach(x => { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', false); });
    if (o) { c.classList.add('open'); b.setAttribute('aria-expanded', true); }
    sfx.chest(o);
  });
}

/* ---------- skills globe: words on a sphere you can spin ---------- */
function globe() {
  const box = $('#globe'); if (!box) return;
  const cv = $('canvas', box), g = cv.getContext('2d');
  // take skills from each group in turn, so every group is on the globe
  const groups = data.skills.map(a => [...a]), words = [], max = box.clientWidth < 420 ? 26 : 42;
  while (words.length < max && groups.some(a => a.length)) for (const a of groups) if (a.length && words.length < max) words.push(a.shift());
  const n = words.length; if (!n) return box.remove();
  const icons = new Map($$('.keys li').map(l => [l.textContent.trim(), l.classList.contains('nk') ? null : new Path2D($('path', l).getAttribute('d'))]));
  const P = words.map((w, i) => { const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return { w, ic: icons.get(w.trim()), x: Math.cos(a) * r, y, z: Math.sin(a) * r }; });
  const E = []; P.forEach((p, i) => P.map((q, j) => [j, (p.x - q.x) ** 2 + (p.y - q.y) ** 2 + (p.z - q.z) ** 2]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 3).forEach(([j]) => { if (!E.some(([a, b]) => a === j && b === i)) E.push([i, j]); }));
  let S = 0, d = 1, yaw = .4, pitch = -.25, vy = .0035, vp = 0, live = false, raf = 0, drag = null;
  const size = () => { S = box.clientWidth; d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(S * d); };
  function draw() {
    const a = Math.cos(yaw), b = Math.sin(yaw), c = Math.cos(pitch), e = Math.sin(pitch), R = S * .36, f = S * 1.5;
    for (const p of P) { const x = p.x * a + p.z * b, z = p.z * a - p.x * b, y = p.y * c - z * e; p.q = p.y * e + z * c; p.k = f / (f - p.q * R); p.sx = S / 2 + x * R * p.k; p.sy = S / 2 + y * R * p.k; }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, S, S); g.lineWidth = 1; g.strokeStyle = css3(pal.acc);
    for (const [i, j] of E) { const p = P[i], q = P[j]; g.globalAlpha = .05 + .17 * (p.q + q.q + 2) / 4; g.beginPath(); g.moveTo(p.sx, p.sy); g.lineTo(q.sx, q.sy); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = clamp(S / 36, 11, 15);
    for (const p of [...P].sort((u, v) => u.q - v.q)) {
      const s = p.k * (.8 + .28 * (p.q + 1) / 2); g.globalAlpha = .14 + .86 * ((p.q + 1) / 2) ** 1.7;
      g.setTransform(d * s, 0, 0, d * s, d * p.sx, d * p.sy); g.font = `500 ${fs}px "JetBrains Mono",monospace`;
      if (p.q > .1) { const w = g.measureText(p.w).width; g.fillStyle = css3(pal.bg); g.fillRect(-w / 2 - 5, -fs * .8, w + 10, fs * 1.6); }
      if (p.ic) { g.save(); g.translate(-fs * .75, -fs * 2.35); g.scale(fs / 16, fs / 16); g.fillStyle = css3(pal.acc); g.fill(p.ic); g.restore(); }
      g.fillStyle = css3(blend(pal.acc2, pal.acc, clamp(p.q + .6, 0, 1))); g.fillText(p.w, 0, 0);
    }
  }
  function loop() {
    if (!drag) { yaw += vy; pitch += vp; vy += ((vy < 0 ? -.0035 : .0035) - vy) * .03; vp *= .94; pitch += (-.25 - pitch) * .008; }
    draw(); raf = live && !document.hidden && !reduce ? requestAnimationFrame(loop) : 0;
  }
  const start = () => { if (!raf && live) raf = requestAnimationFrame(loop); };
  box.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', e => { if (!drag) return; vy = (e.clientX - drag.x) * .006; vp = (e.clientY - drag.y) * -.005; yaw += vy; pitch = clamp(pitch + vp, -1.2, 1.2); drag = { x: e.clientX, y: e.clientY }; if (reduce) draw(); });
  for (const t of ['pointerup', 'pointercancel', 'pointerleave']) box.addEventListener(t, () => { drag = null; });
  onTheme(draw); size(); draw(); document.fonts?.ready.then(draw);
  addEventListener('resize', () => { size(); draw(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  new IntersectionObserver(es => { live = es[0].isIntersecting; start(); }).observe(box);
}

/* ---------- terminal replay ---------- */
function terminal() {
  const out = $('#term'), all = data.scenes; if (!out || !all.length) return;
  const tabs = $$('#tabs button'), head = $('#termTitle'), cls = t => /^\$|\d/.test(t) ? 'p' : 'd';
  const full = s => s.lines.map(t => `<span class="${cls(t)}">${esc(t)}</span>`).join('\n');
  let cur = 0, li = 0, ci = 0, html = '', id = 0, seen = false, run = false;
  // keep the box as tall as the longest scene, so the page never jumps
  const fit = () => { const keep = out.innerHTML; out.style.minHeight = ''; let h = 0; for (const s of all) { out.innerHTML = full(s); h = Math.max(h, out.offsetHeight); } out.innerHTML = keep; out.style.minHeight = h + 'px'; };
  const later = (f, ms) => { clearTimeout(id); id = setTimeout(f, ms); };
  function type() {
    if (!seen || document.hidden) { run = false; return; }
    run = true; const lines = all[cur].lines;
    if (li >= lines.length) return later(() => { if (seen) open((cur + 1) % all.length); else run = false; }, 4500);
    const t = lines[li]; ci++;
    out.innerHTML = html + `<span class="${cls(t)}">${esc(t.slice(0, ci))}</span>▌`;
    if (ci >= t.length) { html += `<span class="${cls(t)}">${esc(t)}</span>\n`; li++; ci = 0; return later(type, t[0] === '$' ? 500 : 220); }
    later(type, t[0] === '$' ? 34 : 12);
  }
  function open(i) {
    cur = i; li = ci = 0; html = ''; head.textContent = all[i].title || ''; tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    if (reduce) out.innerHTML = full(all[i]); else type();
  }
  tabs.forEach((b, i) => { b.onclick = () => { sfx.wood(); clearTimeout(id); open(i); }; });
  fit(); document.fonts?.ready.then(fit); let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; fit(); } });
  if (reduce) return;
  const go = () => { if (seen && !run && !document.hidden) type(); };
  new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; go(); }).observe(out);
  document.addEventListener('visibilitychange', go);
}

/* ---------- projects: draggable 3D carousel ---------- */
function carousel() {
  const st = $('#stage'); if (!st) return;
  const det = $('#detail'), pgs = $$('.pg', st), N = pgs.length, cnt = $('#cnt'), two = n => String(n).padStart(2, '0');
  let shown = 0, pos = 0, target = 0, drag = null, moved = 0, raf = 0;
  const ring = N >= 5, mod = n => ((n % N) + N) % N;              // five or more projects wrap round in a ring
  const lim = (n, e = 0) => ring ? n : clamp(n, -e, N - 1 + e);
  const gap = () => Math.min(innerWidth * .3, 400) * (innerWidth < 760 ? 1.35 : 1);
  function render() {
    const G = gap(), cur = ring ? mod(Math.round(pos)) : clamp(Math.round(pos), 0, N - 1);
    pgs.forEach((e, i) => {
      const d = ring ? mod(i - pos + N / 2) - N / 2 : i - pos, a = Math.abs(d);
      e.style.transform = `translateX(${d * G}px) translateZ(${-a * 120}px) rotateY(${clamp(-d * 26, -60, 60)}deg) scale(${Math.max(.6, 1 - a * .07)})`;
      e.style.opacity = clamp(1 - a * .28, 0, ring ? (N / 2 - a) * 2 : 1); e.style.zIndex = 100 - Math.round(a * 10); e.style.visibility = e.style.opacity > 0 ? '' : 'hidden';
      e.classList.toggle('cur', i === cur);
    });
    if (cur !== shown) { sfx.stone(); shown = cur; det.innerHTML = detailHTML(data.projects[cur], cur, N); }
    cnt.textContent = `${two(cur + 1)} / ${two(N)}`;
  }
  function loop() { pos += (target - pos) * (reduce ? 1 : .14); if (Math.abs(target - pos) < .001) pos = target; render(); raf = pos !== target || drag ? requestAnimationFrame(loop) : 0; }
  const kick = () => { raf ||= requestAnimationFrame(loop); };
  const go = n => { target = lim(Math.round(n)); kick(); };
  st.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, p: target }; moved = 0; st.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; moved = Math.max(moved, Math.abs(dx)); if (moved > 6) { target = lim(drag.p - dx / gap(), .4); kick(); } }, { passive: true });
  const end = () => { if (!drag) return; drag = null; st.classList.remove('drag'); go(target); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  st.addEventListener('click', e => { const b = e.target.closest('.pg'); if (b && moved <= 6) { const t = Math.round(target), d = +b.dataset.i - (ring ? mod(t) : t); go(t + (ring ? mod(d + N / 2) - N / 2 : d)); } });
  st.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(target + d); } });
  $('#prev').onclick = () => go(target - 1); $('#next').onclick = () => go(target + 1);
  addEventListener('resize', render); render();
}

/* ---------- star field behind the page: scrolling turns it into a warp ---------- */
function warp() {
  const cv = document.createElement('canvas'); cv.id = 'stars'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);
  const g = cv.getContext('2d'); let W, H, d, S = [], v = 0, y0 = scrollY, raf = 0, last = 0;
  const put = s => { s.x = (Math.random() - .5) * 2; s.y = (Math.random() - .5) * 2; s.z = .15 + Math.random() * .85; s.c = Math.random(); return s; };
  function size() {
    if (W === innerWidth && Math.abs(H - innerHeight) < 120) return;       // ignore a phone's address bar sliding away
    W = innerWidth; H = innerHeight; d = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * d; cv.height = H * d;
    S = Array.from({ length: clamp(Math.round(W * H / 7000), 50, 190) }, () => put({})); draw(0);
  }
  function draw(mv) {
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); const C = [css3(pal.fg), css3(pal.acc), css3(pal.acc2)]; g.lineCap = 'round';
    const k = Math.min(W, H) * .5, streak = clamp(mv * 9, -.45, .45);
    for (const s of S) {
      s.z -= mv; if (s.z < .1) { put(s); s.z = 1; } else if (s.z > 1.02) { put(s); s.z = .12; }
      const x = s.x * k / s.z + W / 2, y = s.y * k / s.z + H / 2;
      if (x < -60 || x > W + 60 || y < -60 || y > H + 60) { if (mv) { put(s); s.z = .4 + Math.random() * .6; } continue; }
      const z = Math.max(.1, s.z + streak), n = 1 - s.z;
      g.strokeStyle = C[s.c < .6 ? 0 : s.c < .82 ? 1 : 2]; g.globalAlpha = .12 + n * .5; g.lineWidth = .7 + n * 1.2;
      g.beginPath(); g.moveTo(x, y); g.lineTo(s.x * k / z + W / 2 + .01, s.y * k / z + H / 2); g.stroke();
    }
  }
  function loop(now) {
    const dt = clamp((now - last) / 16.667, .25, 3); last = now;
    v *= Math.pow(.9, dt); if (Math.abs(v) < .00004) v = 0;
    draw(v * dt); raf = v && !document.hidden ? requestAnimationFrame(loop) : 0;        // rests when you stop scrolling
  }
  onTheme(() => draw(0)); addEventListener('resize', size); size();
  if (!reduce) addEventListener('scroll', () => { const y = scrollY; v = clamp(v + (y - y0) * .000022, -.028, .028); y0 = y; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }, { passive: true });
}

/* ---------- quotes: a ray-traced black hole that bends the light around it ----------
   Every pixel follows one light ray past the hole. It is drawn small and scaled
   up, runs only while on screen, and lowers its own quality on slow devices. */
function blackHole() {
  const sec = $('#quotes'); if (!sec) return;
  const cv = $('#hole'), spot = $('#holeSpot'), qs = $$('.q', sec);
  let cur = 0, auto = !reduce && qs.length > 1, timer = 0, seen = false, hover = false, wave = 9, gl, U, raf = 0, last = 0, clock = 0, q = 1, slow = 0, n = 0, dead = false;
  const m = [0, 0], eye = [0, 0];
  const show = i => { cur = (i + qs.length) % qs.length; qs.forEach((e, k) => e.classList.toggle('on', k === cur)); wave = 0; arm(); };
  const arm = () => { clearTimeout(timer); if (auto && seen && !hover && !document.hidden) timer = setTimeout(() => show(cur + 1), 7500); };
  const play = $('#qPlay'), paint = () => { if (play) { play.classList.toggle('off', !auto); play.setAttribute('aria-label', auto ? 'Pause quotes' : 'Play quotes'); } };
  if (play) {
    $('#qPrev').onclick = () => { sfx.stone(); show(cur - 1); }; $('#qNext').onclick = () => { sfx.stone(); show(cur + 1); };
    play.onclick = () => { auto = !auto; sfx.wood(); paint(); arm(); };
    spot.onclick = () => { sfx.orb(); show(cur + 1); };
    const st = $('#quoteStack'); st.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hover = true; arm(); } }); st.addEventListener('pointerleave', () => { hover = false; arm(); });
  }
  paint();
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;uniform vec2 v,c,e;uniform float s,t,w;uniform vec3 a,b;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float disc(vec3 q,vec3 d){float r=length(q.xz);if(r<2.5||r>7.)return 0.;
float a=t*.5,ca=cos(a),sa=sin(a);vec2 u=mat2(ca,-sa,sa,ca)*q.xz/r;
float b=.3+.75*ns(vec2(r*7.,3.))*ns(u*2.4+r*1.7+9.)*1.9+.35*ns(vec2(r*19.,7.));
b*=smoothstep(2.5,3.,r)*pow(1.-smoothstep(3.,7.,r),1.25);
vec2 k=vec2(-q.z,q.x)/r;return b*pow(max(.2,1.-dot(k,d.xz)*.5),2.);}
void main(){vec2 u=(gl_FragCoord.xy-c)/s;float l=length(u);
float g=(l-w*1.5)*5.;u+=u/max(l,.01)*exp(-g*g)*.05*exp(-w*1.3);
float y=.15+e.y*.16,x=e.x*.4;vec3 f=-vec3(sin(x)*cos(y),sin(y),cos(x)*cos(y)),r=normalize(cross(f,vec3(.12,1,0))),o=cross(r,f);
vec3 p=-f*13.,d=normalize(f*1.75+r*u.x+o*u.y),z=cross(p,d);float H=dot(z,z),A=1.,C=0.,K=0.;bool in_=false;
for(int i=0;i<110;i++){float R=length(p);if(R<1.){in_=true;break;}if(R>13.5&&dot(p,d)>0.)break;
float k=clamp(R*.11,.07,1.);d-=1.5*H*p/(R*R*R*R*R)*k;vec3 N=p+d*k;
if(p.y*N.y<0.&&K<2.){K+=1.;float D=disc(mix(p,N,p.y/(p.y-N.y)),normalize(d))*(K<1.5?1.:smoothstep(2.68,2.9,sqrt(H)));C+=A*D*1.25;A*=1.-min(.85,D);}p=N;}
float B=(sqrt(H)-2.64)*17.;C+=A*.55*exp(-B*B);
if(!in_){vec3 n=normalize(d);vec2 G=vec2(atan(n.x,n.z)*30.,asin(clamp(n.y,-1.,1.))*30.),I=floor(G);float a=h(I);
if(a>.9){vec2 O=fract(G)-.5-(vec2(h(I+3.),h(I+7.))-.5)*.7;C+=A*smoothstep(.11,0.,length(O))*(a-.9)*7.;}}
C=1.-exp(-C*1.35);vec2 E=gl_FragCoord.xy/v;C*=smoothstep(0.,.12,E.y)*smoothstep(1.,.88,E.y);vec3 T=mix(b*C,mix(a,vec3(1),smoothstep(.62,1.,C)*.85)*C,smoothstep(.08,.5,C));gl_FragColor=vec4(T,C);}`;
  const tint = () => { gl.uniform3fv(U.a, pal.acc); gl.uniform3fv(U.b, pal.acc2); };
  onTheme(() => { if (gl && !dead) { tint(); if (reduce) draw(); } });
  function init() {
    gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return false;
    const prg = gl.createProgram();
    for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prg, s); }
    gl.linkProgram(prg); if (!gl.getProgramParameter(prg, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prg)); return false; }
    gl.useProgram(prg); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prg, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['v', 'c', 'e', 's', 't', 'w', 'a', 'b'].map(k => [k, gl.getUniformLocation(prg, k)]));
    tint(); size(); return true;
  }
  function size() {
    if (!gl) return;
    const W = sec.clientWidth, H = sec.clientHeight, k = Math.min(1, Math.sqrt(5e5 / (W * H))) * q;
    cv.width = Math.max(1, Math.round(W * k)); cv.height = Math.max(1, Math.round(H * k)); gl.viewport(0, 0, cv.width, cv.height);
    const a = sec.getBoundingClientRect(), b = spot.getBoundingClientRect();
    gl.uniform2f(U.v, cv.width, cv.height); gl.uniform2f(U.c, cv.width / 2, cv.height - (b.top - a.top + b.height / 2) * k);
    gl.uniform1f(U.s, Math.min(b.height * .82, W * .52) * k);
  }
  function draw() { gl.uniform1f(U.t, clock % 1256.637); gl.uniform1f(U.w, wave); gl.uniform2f(U.e, eye[0], eye[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function frame(now) {
    raf = 0; if (dead || !seen || document.hidden) return;
    raf = requestAnimationFrame(frame);
    const ms = now - last; if (ms < 30) return;                                    // about 30 frames a second is enough here
    last = now; const dt = Math.min(ms, 100) / 1000; clock += dt; wave = Math.min(9, wave + dt);
    for (const i of [0, 1]) eye[i] += (m[i] - eye[i]) * .06;
    if (n++ > 5) { slow = slow * .9 + ms * .1; if (slow > 48 && q > .4) { q *= .75; slow = 30; n = 0; size(); } }
    draw();
  }
  const start = () => { arm(); if (!gl && !dead) { if (!init()) { dead = true; return sec.classList.add('flat'); } } if (dead) return; if (reduce) return draw(); if (!raf) { last = performance.now(); n = 0; slow = 30; raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; seen ? start() : arm(); }, { rootMargin: '80px' }).observe(sec);
  document.addEventListener('visibilitychange', () => { if (seen && !document.hidden) start(); else arm(); });
  sec.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = sec.getBoundingClientRect(); m[0] = (e.clientX - r.left) / r.width * 2 - 1; m[1] = clamp((e.clientY - r.top) / r.height * 2 - 1, -.8, 1); }, { passive: true });
  sec.addEventListener('pointerleave', () => { m[0] = m[1] = 0; });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; sec.classList.add('flat'); });
  new ResizeObserver(() => { if (gl && !dead) { size(); if (reduce) draw(); } }).observe(sec);
}

/* ---------- the clock under the quotes: an hour on Miller's planet is seven years on Earth ---------- */
function millerClock() {
  const el = $('#miller'); if (!el) return;
  const say = (n, u) => `${n} ${u}${n === 1 ? '' : 's'}`;
  const tick = () => {
    const s = Math.max(1, Math.round(performance.now() / 1000)), h = s * 7 * 8766 / 3600, d = h / 24;
    const here = s < 60 ? say(s, 'second') : say(Math.floor(s / 60), 'minute'), there = d < 2 ? say(Math.round(h), 'hour') : d < 60 ? say(Math.round(d), 'day') : d < 730 ? say(Math.round(d / 30.44), 'month') : say(Math.floor(d / 365.25), 'year');
    el.textContent = `You've been here ${here}. On Miller's planet, that would cost you ${there} on Earth.`;
  };
  let id = 0; new IntersectionObserver(es => { clearInterval(id); if (es.at(-1).isIntersecting) { tick(); id = setInterval(tick, 1000); } }).observe(el);
}

/* ---------- contact: a ring ship of twelve modules, after the Endurance ---------- */
function ship() {
  const box = $('#ship'); if (!box) return;
  const cv = $('canvas', box), g = cv.getContext('2d'), F = [];
  // each block is turned about the ring's axis, then cut into six faces
  const block = (x, y, z, w, h, d, a) => {
    const c = Math.cos(a), s = Math.sin(a), P = []; for (let i = 0; i < 8; i++) { const u = x + (i & 1 ? w : -w), v = y + (i & 2 ? h : -h); P.push([u * c - v * s, u * s + v * c, z + (i & 4 ? d : -d)]); }
    for (const q of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) F.push(q.map(i => P[i]));
  };
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; block(1, 0, 0, i % 3 ? .1 : .13, .2, i % 3 ? .11 : .15, a); block(1, 0, 0, .045, .27, .045, a + Math.PI / 12); }
  for (let i = 0; i < 4; i++) block(.52, 0, 0, .4, .028, .028, i * Math.PI / 2);
  block(0, 0, 0, .15, .15, .2, .785); block(0, 0, .3, .08, .08, .12, 0); block(0, 0, -.32, .1, .07, .13, 0);
  let S = 0, d = 1, spin = 0, v = .006, raf = 0, live = false, last = 0; const m = [0, 0], tilt = [0, 0];
  const size = () => { S = box.clientWidth; d = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(S * d); };
  function draw() {
    const a = Math.cos(spin), b = Math.sin(spin), X = 1.02 + tilt[1] * .3, Y = .42 + tilt[0] * .5, c = Math.cos(X), e = Math.sin(X), p = Math.cos(Y), q = Math.sin(Y), R = S * .36;
    const at = ([x, y, z]) => { [x, y] = [x * a - y * b, x * b + y * a]; [y, z] = [y * c - z * e, y * e + z * c]; [x, z] = [x * p + z * q, z * p - x * q]; return [x, y, z]; };
    const out = [];
    for (const f of F) {
      const P = f.map(at), [A, B, , D] = P, u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], w = [D[0] - A[0], D[1] - A[1], D[2] - A[2]];
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = (Math.hypot(...n) || 1) * (n[2] < 0 ? -1 : 1), mid = P.reduce((s, k) => s + k[2], 0) / 4;
      out.push([mid, P, Math.max(0, (n[0] * -.5 + n[1] * -.62 + n[2] * .6) / l)]);
    }
    g.setTransform(d, 0, 0, d, S * d / 2, S * d / 2); g.clearRect(-S / 2, -S / 2, S, S); g.lineWidth = .8; g.lineJoin = 'round';
    for (const [, P, l] of out.sort((s, t) => s[0] - t[0])) {
      g.beginPath(); P.forEach(([x, y, z], i) => { const k = R * 4 / (4 - z); g[i ? 'lineTo' : 'moveTo'](x * k, y * k); }); g.closePath();
      g.fillStyle = css3(blend(blend(pal.bg, pal.acc2, .1), blend(pal.acc, pal.fg, .3), l)); g.fill(); g.strokeStyle = css3(blend(pal.bg, pal.acc, .45)); g.stroke();
    }
  }
  function loop(now) {
    const dt = clamp((now - last) / 16.667, .25, 3); last = now; v += (.006 - v) * .008 * dt; spin = (spin + v * dt) % 6.28319;
    for (const i of [0, 1]) tilt[i] += (m[i] - tilt[i]) * .05 * dt;
    draw(); raf = live && !document.hidden && !reduce ? requestAnimationFrame(loop) : 0;
  }
  const start = () => { if (!raf && live) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  box.addEventListener('click', () => { v = .117; sfx.level(); });                              // 67, 68 RPM
  const sec = $('#contact');
  sec.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { m[0] = e.clientX / innerWidth * 2 - 1; m[1] = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  onTheme(draw); size(); draw(); addEventListener('resize', () => { size(); draw(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
  new IntersectionObserver(es => { live = es.at(-1).isIntersecting; start(); }).observe(box);
}

/* ---------- start ---------- */
const R = await import('./render.js');
detailHTML = R.projectDetail;
// Inside the editor's preview frame, draw the unpublished draft instead.
let draft = null;
try { if (parent !== window && location.search === '?preview') draft = parent.portfolioDraft?.(); } catch {}
if (draft) { document.documentElement.dataset.theme = (await import('./themes.js')).themeOf(draft); document.getElementById('app').innerHTML = R.renderBody(draft, (await import('./logos.js')).logo); data = R.clientData(draft); }
else data = JSON.parse($('#data').textContent);
readTheme();
for (const f of [warp, themeMenu, chrome, heroName, typedRoles, journey, globe, terminal, carousel, blackHole, millerClock, ship]) try { f(); } catch (e) { console.error(e); }
if (draft) {
  let y = 0; try { y = +sessionStorage.getItem('previewY') || 0; } catch {}
  document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, y);
  addEventListener('scroll', () => { try { sessionStorage.setItem('previewY', scrollY); } catch {} }, { passive: true });
}
