import { hintState, readNames, resumeAt, clamp } from './logic.js';
import { sfx, setMuted, wake } from './sound.js';

export const $ = s => document.querySelector(s);
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) p.startsWith('--') ? e.style.setProperty(p, x) : e.style[p] = x;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v; // only ever fed literals from this repo
    else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.filter(k => k != null)); return e;
}
export const art = (name, cls = '', alt = '') => h('img', { src: `../art/${name}.webp`, class: cls, alt, draggable: 'false' });

/** One-finger or mouse drag. cb: start(p,e), move(p,e), end(p,e). p is relative to the play area. */
export function drag(el, play, cb) {
  const at = e => { const r = play.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, cx: e.clientX, cy: e.clientY }; };
  let on = null, from;
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => { if (on !== null) return; on = e.pointerId; from = at(e); try { el.setPointerCapture(on); } catch {} e.preventDefault(); cb.start?.(from, e); });
  el.addEventListener('pointermove', e => { if (e.pointerId === on) { const p = at(e); cb.move?.({ ...p, dx: p.x - from.x, dy: p.y - from.y }, e); } });
  const up = e => { if (e.pointerId === on) { on = null; const p = at(e); cb.end?.({ ...p, dx: p.x - from.x, dy: p.y - from.y }, e); } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}

/* ---- confetti ---- */
let bits = [], raf = 0;
export function confetti(colors, n = 120, from) {
  const c = $('#fx'), g = c.getContext('2d'), d = Math.min(devicePixelRatio || 1, 2);
  c.width = innerWidth * d; c.height = innerHeight * d;
  if (calm) n = Math.min(n, 24);
  for (let i = 0; i < n; i++) bits.push({ x: from?.x ?? innerWidth * Math.random(), y: from?.y ?? -20 - Math.random() * 200, vx: (Math.random() - .5) * (from ? 11 : 3), vy: from ? -Math.random() * 13 - 2 : Math.random() * 3 + 1, r: Math.random() * 6, vr: (Math.random() - .5) * .3, w: 6 + Math.random() * 7, h: 4 + Math.random() * 5, c: colors[i % colors.length] });
  const tick = () => {
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
    for (const b of bits) { b.vy = Math.min(b.vy + .22, 5); b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore(); }
    bits = bits.filter(b => b.y < innerHeight + 30);
    raf = bits.length ? requestAnimationFrame(tick) : (g.clearRect(0, 0, innerWidth, innerHeight), 0);
  };
  if (!raf) raf = requestAnimationFrame(tick);
}

/** A canvas you rub away. onRub(ratioCleared) fires as it goes. */
export function scratch(canvas, brush, paint, onRub) {
  const g = canvas.getContext('2d', { willReadFrequently: true }), d = Math.min(devicePixelRatio || 1, 2);
  const w = canvas.clientWidth, ht = canvas.clientHeight; canvas.width = w * d; canvas.height = ht * d; g.scale(d, d); paint(g, w, ht);
  const full = count(); let last = null, moves = 0;
  function count() { const a = g.getImageData(0, 0, canvas.width, canvas.height).data; let n = 0; for (let i = 3; i < a.length; i += 4 * 61) if (a[i] > 90) n++; return n; }
  const tear = (x, y) => { g.beginPath(); for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, r = brush * (.72 + Math.random() * .5); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); };
  const rub = p => {
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    const s = last || p, n = Math.max(1, Math.ceil(Math.hypot(p.x - s.x, p.y - s.y) / (brush * .5)));
    for (let i = 1; i <= n; i++) tear(s.x + (p.x - s.x) * i / n, s.y + (p.y - s.y) * i / n);
    last = p; if (++moves % 4 === 0) onRub(1 - count() / full);
  };
  drag(canvas, canvas, { start: p => { last = null; rub(p); }, move: rub, end: () => onRub(1 - count() / full) });
}

/* ---- the show ---- */
export function startGift(cfg) {
  const names = readNames(location.hash), key = `gift:${cfg.id}`;
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const play = $('#play'), muse = $('#muse'), say = $('#line'), todo = $('#todo'), acts = $('#acts'), step = $('#step');
  let cleanup = [], used = 0, token = 0;
  cfg.preload.forEach(n => { new Image().src = `../art/${n}.webp`; });

  const mood = m => { const src = `../art/${cfg.muse}-${m}.webp`; if (muse.getAttribute('src') !== src) muse.src = src; if (!calm) { muse.classList.remove('hop'); void muse.offsetWidth; muse.classList.add('hop'); } };
  const speak = (t, m) => { say.textContent = t; say.classList.remove('in'); void say.offsetWidth; say.classList.add('in'); clearTimeout(speak.t); speak.t = setTimeout(() => say.classList.remove('in'), 450); if (m) mood(m); };
  /** Failsafe: if a browser stalls the entrance animations, show everything anyway. */
  const settle = () => { const my = token; setTimeout(() => { if (my === token) { play.querySelectorAll('.enter').forEach(e => e.classList.remove('enter')); document.body.classList.add('settled'); } }, 1500); };
  const button = (label, fn, cls = 'main') => h('button', { class: cls, type: 'button', onclick: fn }, label);

  function clear() { cleanup.forEach(f => f()); cleanup = []; play.replaceChildren(); acts.replaceChildren(); document.body.classList.remove('nomuse', 'finale', 'intro', 'settled'); }

  function run(i) {
    clear(); used = 0; const my = ++token, s = cfg.stages[i];
    document.body.dataset.stage = s.id; store.set(key, i);
    step.textContent = s.step; todo.textContent = s.todo; speak(s.line, s.mood || 'hi');
    const alive = () => my === token;
    const c = {
      play, muse, names, sfx, alive,
      say: (t, m) => alive() && speak(t, m), todo: t => alive() && (todo.textContent = t),
      later: (fn, ms) => { const t = setTimeout(() => alive() && fn(), ms); cleanup.push(() => clearTimeout(t)); },
      frame: fn => { let id, last = performance.now(); const go = n => { if (!alive()) return; const dt = Math.min(.05, (n - last) / 1000); last = n; if (fn(dt) !== false) id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); cleanup.push(() => cancelAnimationFrame(id)); },
      onClean: f => cleanup.push(f), party: (n, from) => confetti(cfg.colors, n, from), hold: () => acts.replaceChildren(),
      /** Ends the stage at the reader's pace: her last word, then one button. */
      finish: (line, label, m = 'smug') => { if (!alive() || c.over) return; c.over = true; speak(line, m); todo.textContent = ''; acts.replaceChildren(button(label, () => { wake(); sfx.tap(); next(i); })); acts.firstChild.focus({ preventScroll: true }); },
    };
    const hint = button(cfg.bribe[0], () => {
      sfx.tap(); const st = hintState(s.hints, used++);
      if (st.skip) { sfx.yes(); next(i); return; }
      speak(st.text, 'tired'); hint.textContent = cfg.bribe[Math.min(used, cfg.bribe.length - 1)];
      if (used >= s.hints.length) hint.textContent = 'Make her do it';
    }, 'hint');
    acts.append(hint);
    settle(); s.run(c); play.querySelectorAll('.enter').forEach((e, n) => e.style.setProperty('--d', `${n * 60}ms`));
  }
  const next = i => i + 1 < cfg.stages.length ? run(i + 1) : finale();

  function finale() {
    clear(); token++; document.body.classList.add('finale'); document.body.dataset.stage = 'finale'; store.set(key, 'won');
    step.textContent = cfg.end.step; speak(cfg.end.line, 'yay'); todo.textContent = '';
    play.append(cfg.end.card(names)); settle();
    acts.append(button(cfg.end.again, () => { store.set(key, 0); intro(); }, 'hint'));
    confetti(cfg.colors, 220); sfx[cfg.end.tune]();
  }

  function intro() {
    clear(); token++; document.body.classList.add('intro'); document.body.dataset.stage = 'intro';
    step.textContent = 'Step 1 of 1'; speak(cfg.intro.line, 'hi'); todo.textContent = cfg.intro.todo;
    play.append(...cfg.intro.scene({ names })); settle();
    play.querySelectorAll('.enter').forEach((e, n) => e.style.setProperty('--d', `${n * 60}ms`));
    const saved = store.get(key), at = resumeAt(saved, cfg.stages.length);
    acts.append(button(cfg.intro.go, () => { wake(); sfx[cfg.intro.tune]?.(); run(0); }));
    if (saved === 'won') acts.append(button('Skip to my gift', () => { wake(); finale(); }, 'hint'));
    else if (at) acts.append(button('Pick up where I left off', () => { wake(); run(at); }, 'hint'));
  }

  const mute = $('#mute'); let m = store.get('gift:mute') === '1';
  const paint = () => { setMuted(m); mute.setAttribute('aria-pressed', m); mute.setAttribute('aria-label', m ? 'Turn sound on' : 'Turn sound off'); mute.classList.toggle('off', m); };
  mute.onclick = () => { m = !m; store.set('gift:mute', m ? '1' : '0'); paint(); }; paint();
  document.addEventListener('gesturestart', e => e.preventDefault());
  intro();
  return { run, finale, clamp };
}
