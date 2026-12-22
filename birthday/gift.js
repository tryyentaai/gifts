import { startGift, h, art, drag, scratch, calm, confetti } from '../shared/engine.js';
import { followPath, formAge, barDrop, clamp, dist } from '../shared/logic.js';

const COLORS = ['#ff8fab', '#5cc8c8', '#ffe76a', '#a81e3a', '#12382f', '#fff4e3'];
const NS = s => { const d = document.createElement('div'); d.innerHTML = s; return d.firstElementChild; };
const HAT = '<svg class="hat" viewBox="0 0 40 50" aria-hidden="true"><path d="M20 4 36 46Q20 52 4 46Z" fill="#5cc8c8"/><path d="m15 17 11 3 3 8-17-4zM9 34l23 5 2 6-27-6z" fill="#ff8fab"/><circle cx="20" cy="5" r="5" fill="#ffe76a"/></svg>';
const banner = done => { const b = h('div', { class: 'banner', role: 'img', 'aria-label': done ? 'Happy Birthmas' : 'Merry Christmas' }), put = (s, cut) => b.replaceChildren(...[...s].map((ch, i) => h('i', { class: ch === ' ' ? 's' : i < cut ? 'new' : '', style: { '--r': (i * 47 % 17 - 8) + 'deg' } }, ch))); put(done ? 'HAPPY BIRTHMAS' : 'MERRY CHRISTMAS', done ? 11 : 0); b.redo = () => { put('HAPPY BIRTHMAS', 11); b.setAttribute('aria-label', 'Happy Birthmas'); }; return b; };

const SPR = ['#ff5d8f', '#2bb3b3', '#ffcf33', '#8b5cd6', '#ff8a3d', '#1d5748'];
const strip = (g, x, y, s) => { g.save(); g.translate(x, y); g.rotate(Math.random() * 6.28); g.fillStyle = SPR[Math.floor(Math.random() * 6)]; g.fillRect(-s, -s * .32, s * 2, s * .64); g.restore(); };
/** Paints sprinkles on the cake art; x and y ranges match the frosting in cake.webp. */
const sprinkler = cv => { const d = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, g = cv.getContext('2d'); cv.width = W * d; cv.height = cv.clientHeight * d; g.scale(d, d); return n => { for (let i = 0; i < n; i++) strip(g, W * (.15 + Math.random() * .7), cv.clientHeight * (.07 + Math.random() * .52), W * .015); }; };

const convert = {
  id: 'convert', step: 'Step 1 of 1', mood: 'oops', line: 'I have ten seconds and one pack of sticky notes. Make everything in here look like a birthday. Go!', todo: 'Tap the Christmas things.',
  hints: ['Tap each decoration to slap a birthday on it.', 'If one of them goes back to being Christmas, tap it again. He does that.'],
  run(c) {
    const T = [['tree', 'Birthday fern'], ['santa', 'Uncle Gary'], ['wreath', 'Donut. Do not eat'], ['deer', 'Party horse'], ['cracker', 'Dave from work']], SAY = ['Yes! A fern. Ferns are festive.', 'That is Uncle Gary. He lets himself in.', 'A donut. Delicious. Do not eat it.', 'A horse. In a party hat. Nobody will ask.', 'That is Dave. From work. He is very stiff.'];
    const ban = banner(false), clock = h('div', { class: 'clock' }, '0:10'), done = new Set(); let secs = 10, relapsed = false;
    const items = T.map(([n, note], i) => { const b = h('button', { class: 'thing enter', type: 'button', 'aria-label': `Christmas ${n === "cracker" ? "nutcracker" : n}` }, h('span', { class: 'fig' }, art(n)));
      b.onclick = () => { if (done.has(i)) return; done.add(i); b.firstChild.append(NS(HAT), h('div', { class: 'note-s', style: { rotate: (i * 5 % 13 - 6) + 'deg' } }, note)); b.setAttribute('aria-label', note); c.sfx.pop(); c.say(SAY[i], i === 1 ? 'oops' : 'smug');
        if (done.size < 5) return;
        if (!relapsed) { relapsed = true; c.later(() => { done.delete(1); items[1].querySelectorAll('.hat,.note-s').forEach(e => e.remove()); c.sfx.no(); c.say('Gary took his hat off. He just said "ho". Get him!', 'oops'); c.todo('Fix Uncle Gary.'); }, 1100); return; }
        clock.remove(); ban.redo(); c.sfx.mixup(); c.party(80); c.finish('Happy Birthmas. I ran out of sticky notes. Nobody reads banners.', 'It\'s perfect'); };
      return b; });
    c.play.append(ban, clock, h('div', { class: 'c shelf', style: { top: '52%' } }, ...items));
    const LATE = ['0:01', '0:01', '0:00 and a half', '0:00 and a bit', 'take your time'];
    const tick = () => { secs--; clock.textContent = secs > 0 ? `0:${String(secs).padStart(2, '0')}` : LATE[Math.min(-secs, 4)]; if (secs <= 3 && secs > 0) c.sfx.tick(); if (secs > -4) c.later(tick, secs > 0 ? 1000 : 1700); }; c.later(tick, 1500);
  },
};

const sprinkles = {
  id: 'sprinkles', step: 'Step 2 of 1', mood: 'hi', line: 'Cake! Plain vanilla. But funfetti is just vanilla with ambition. Shake the jar.', todo: 'Drag the jar and shake it over the cake.',
  hints: ['Hold the jar and wiggle it back and forth, fast.', 'If you cannot see the cake any more, wipe the screen with your finger.'],
  run(c) {
    const cake = h('div', { class: 'cake g enter' }, art('cake')), cv = h('canvas', { class: 'over' }), pile = h('canvas', { class: 'over' }), jar = h('button', { class: 'jar grab', type: 'button', 'aria-label': 'Sprinkle jar. Press Enter to shake' }, art('jar'));
    cake.append(cv, jar); c.play.append(banner(true), h('div', { class: 'c', style: { top: '50%' } }, cake), pile);
    let n = 0, dir = 0, lx = 0, spilled = false, add;
    const one = () => { add ||= sprinkler(cv); add(1); };
    const shake = () => { if (spilled) return; n++; one(); c.sfx.tick();
      if (n === 1) c.say('One sprinkle. Magnificent. Only 399 to go.', 'smug'); if (n === 5) c.say('At this rate it will be ready for your next birthday. Harder!', 'tired'); if (n === 9) c.say('The lid is making a noise. Ignore the noise.', 'oops'); if (n >= 12) spill(); };
    const spill = () => { spilled = true; jar.remove(); c.sfx.thud(); for (let i = 0; i < 260; i++) { n++; } add(260); c.say('THE LID. The lid came off. Where is the cake? Where are YOU?', 'oops'); c.todo('Wipe the sprinkles off the screen.'); pile.classList.add('on');
      scratch(pile, Math.max(34, c.play.clientWidth * .075), (g, w, y) => { g.fillStyle = '#ffd1dc'; g.fillRect(0, 0, w, y); const k = w * y / 210; for (let i = 0; i < k; i++) strip(g, Math.random() * w, Math.random() * y, 8 + Math.random() * 5); },
        r => { if (r > .52 && !c.over) { pile.style.transition = 'opacity .5s'; pile.style.opacity = 0; pile.style.pointerEvents = 'none'; c.sfx.yes(); c.finish('Funfetti! Some of it is tree needles. Think of it as fiber.', 'Is it safe to eat'); } });
      if (!calm) pile.animate([{ transform: 'translateY(-100%)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.3,1.3,.5,1)' }); };
    let ox, oy;
    drag(jar, cake, { start: p => { ox = jar.offsetLeft - p.x; oy = jar.offsetTop - p.y; lx = p.x; }, move: p => { jar.style.left = p.x + ox + 'px'; jar.style.top = p.y + oy + 'px'; const d = p.x - lx; if (Math.abs(d) > 14) { const s = Math.sign(d); if (dir && s !== dir) shake(); dir = s; lx = p.x; } } });
    jar.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shake(); } });
  },
};

const candles = {
  id: 'candles', step: 'Step 3 of 1', mood: 'smug', line: 'I did not have candles. I had candy canes and matches. Blow them out and make a wish.', todo: 'Tap the flames to blow them out.',
  hints: ['Candles do not usually have a power cord.', 'Follow the orange cord down to the plug. Pull it.'],
  run(c) {
    const cake = h('div', { class: 'cake g enter' }, art('cake')); c.play.append(banner(true), h('div', { class: 'c', style: { top: '50%' } }, cake));
    let round = 0, off = false; const X = [27, 38.5, 50, 61.5, 73], Y = [13, 15, 16, 15, 13];
    const cs = X.map((x, i) => { const b = h('button', { class: 'candle', type: 'button', 'aria-label': `Candle ${i + 1}`, style: { left: x + '%', top: Y[i] + '%' }, html: '<svg viewBox="0 0 34 84"><g class="flame"><path d="M12 0c8 9 9 14 7 19a7.500 7.500 0 0 1-14 0C3 14 9 9 12 0z" fill="#ffb02e"/><path d="M12 11c3 4 4 7 2.500 10h-5C8 18 10 15 12 11z" fill="#fff4c9"/></g><path d="M12 84V38c0-12 16-12 16 0v5" fill="none" stroke="#12302a" stroke-width="12" stroke-linecap="round"/><path d="M12 84V38c0-12 16-12 16 0v5" fill="none" stroke="#fff4e3" stroke-width="8" stroke-linecap="round"/><path d="M12 84V38c0-12 16-12 16 0v5" fill="none" stroke="#d32f4e" stroke-width="8" stroke-dasharray="7 8"/></svg>' });
      b.onclick = () => { if (off || b.classList.contains('out')) return; b.classList.add('out'); c.sfx.blow(); if (cs.every(k => k.classList.contains('out'))) { round++; c.later(relight, 700); } }; cake.append(b); return b; });
    const cv = h('canvas', { class: 'over' }); cake.insertBefore(cv, cs[0]); sprinkler(cv)(270);
    const relight = () => { if (off) return; cs.forEach((b, i) => c.later(() => !off && (b.classList.remove('out'), c.sfx.tick()), i * 90)); c.say(['They came back! Trick candles. From the Christmas box. Again!', 'Back again. That is a lot of commitment from a candy cane.', 'I may have wired them to something. I was in a hurry.', 'You have great lungs. I would look at the wire, though.'][Math.min(round - 1, 3)], round > 1 ? 'tired' : 'oops'); if (round >= 3) c.todo('Find out what is powering the candles.'); };
    c.later(() => { const p = c.play.getBoundingClientRect(), k = cake.getBoundingClientRect(), W = p.width, H = p.height, sx = k.left - p.left + k.width * .72, sy = k.top - p.top + k.height * .7, ex = W - 62, ey = H - 58;
      const cord = NS(`<svg class="cord" viewBox="0 0 ${W} ${H}"><path d="M${sx} ${sy}C${sx + 90} ${sy + 20} ${W - 10} ${ey - 120} ${ex - 70} ${ey - 50}S${ex - 60} ${ey} ${ex} ${ey}" fill="none" stroke="#12302a" stroke-width="10" stroke-linecap="round"/><path d="M${sx} ${sy}C${sx + 90} ${sy + 20} ${W - 10} ${ey - 120} ${ex - 70} ${ey - 50}S${ex - 60} ${ey} ${ex} ${ey}" fill="none" stroke="#ff8a3d" stroke-width="6" stroke-linecap="round"/></svg>`);
      const plug = h('button', { class: 'plug', type: 'button', 'aria-label': 'A plug in a socket', style: { left: ex - 32 + 'px', top: ey - 38 + 'px' }, html: '<svg viewBox="0 0 76 76"><rect x="22" y="8" width="50" height="60" rx="7" fill="#fff4e3" stroke="#12302a" stroke-width="2.500"/><path d="M41 52v7M53 52v7" stroke="#12302a" stroke-width="4"/><g class="pg"><rect x="28" y="20" width="36" height="24" rx="6" fill="#ff8a3d" stroke="#12302a" stroke-width="2.500"/><path d="M28 32H6" stroke="#ff8a3d" stroke-width="6"/></g></svg>' });
      plug.onclick = () => { if (off) return; off = true; c.sfx.boing(); cs.forEach(b => b.classList.add('out')); const pg = plug.querySelector('.pg'); pg.style.transition = 'transform .4s'; pg.style.transform = 'translate(-26px,18px) rotate(-18deg)'; c.play.append(h('div', { class: 'dark' })); c.later(() => c.finish('You unplugged the cake. That is a sentence I have now said. Did you make a wish?', 'Yes. For a normal gift'), 1500); };
      c.play.append(cord, plug); }, 620);
  },
};

const age = {
  id: 'age', step: 'Step 4 of 2', mood: 'hi', line: 'Quick form for the insurance. How old are you today? Be honest.', todo: 'Set your age and confirm.',
  hints: ['The form already knows how old you are.', 'You are 29. Just press confirm.'],
  run(c) {
    let v = 50, tries = 0, moving = false; const n = h('div', { class: 'age' }, '50'), r = h('input', { type: 'range', min: 1, max: 110, value: 50, 'aria-label': 'Your age' }), b = h('button', { class: 'main', type: 'button' }, 'Confirm');
    const show = x => { v = x; n.textContent = x; r.value = x; };
    const home = say => { if (moving) return; moving = true; c.say(say, 'smug'); const go = () => { const x = formAge(v); show(x); c.sfx.tick(); if (x !== 29) c.later(go, 70); else { moving = false; tries++; b.textContent = tries > 1 ? '29. Again.' : 'Confirm 29'; c.sfx.plink(); } }; c.later(go, 450); };
    r.oninput = () => { if (moving) r.value = v; else { v = +r.value; n.textContent = v; } };
    r.onchange = () => { if (!moving && v !== 29) home(v > 29 ? ['That cannot be right. Look at you.', 'The form does not accept that. The form has eyes.', 'It is going to do this every time.'][Math.min(tries, 2)] : 'Bold. No. Nice try, though.'); };
    b.onclick = () => { if (moving) return; if (v === 29) { c.sfx.yes(); c.finish('Certified 29. Valid for one year, at which point you will be 29.', 'I accept this'); } else home('That cannot be right. Let me fix that for you.'); };
    c.play.append(banner(true), h('div', { class: 'c', style: { top: '46%' } }, h('div', { class: 'panel enter' }, h('h2', {}, 'Official birthday age form'), n, r, h('div', { class: 'row' }, b))));
  },
};

const cut = {
  id: 'cut', step: 'Step 5 of 2', mood: 'smug', line: 'Your present! The paper has trees on it. Those are birthday trees. Cut along the dotted line.', todo: 'Drag the scissors along the line.',
  hints: ['Put your finger on the scissors and trace the dots. Slowly is fine.', 'If the scissors stop, go back to them and carry on from there.'],
  run(c) {
    const D = ['M30 262C80 262 92 214 74 178S24 120 60 84 140 60 160 100', 'M160 100C180 150 120 170 130 210S200 262 222 214 176 146 206 112 276 90 262 44 190 34 206 66 268 170 290 262'];
    const box = h('div', { class: 'g enter', style: { position: 'relative' } }, art('bgift')), svg = NS('<svg class="cutline" viewBox="0 0 320 320" aria-hidden="true"></svg>'), sc = h('button', { class: 'sciss grab', type: 'button', 'aria-label': 'Scissors. Press Enter to snip', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.120 15.880M14.470 14.480 20 20M8.120 8.120 12 12"/></svg>' });
    box.append(svg, sc); c.play.append(banner(true), h('div', { class: 'c', style: { top: '47%' } }, box));
    let leg = 0, pts, i = 0, done, warned = 0;
    const mk = (d, a) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); for (const k in a) p.setAttribute(k, a[k]); svg.append(p); return p; };
    const lay = () => { mk(D[leg], { fill: 'none', stroke: '#12302a', 'stroke-width': 9, 'stroke-linecap': 'round', opacity: .55 }); const p = mk(D[leg], { fill: 'none', stroke: '#fff4e3', 'stroke-width': 4.5, 'stroke-dasharray': '9 9', 'stroke-linecap': 'round' }), n = p.getTotalLength(); pts = Array.from({ length: Math.ceil(n / 6) + 1 }, (_, k) => p.getPointAtLength(Math.min(n, k * 6))); done = mk('', { fill: 'none', stroke: '#ffe76a', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); i = 0; place(); };
    const place = () => { sc.style.left = pts[i].x / 3.2 + '%'; sc.style.top = pts[i].y / 3.2 + '%'; done.setAttribute('d', 'M' + pts.slice(0, i + 1).map(p => `${p.x} ${p.y}`).join('L')); };
    const go = to => { if (c.over || to === i) return; if (to % 5 === 0) c.sfx.tick(); i = to; place(); if (i < pts.length - 1) return;
      if (leg === 0) { leg = 1; c.sfx.boing(); c.say('Keep going! I am still drawing the line. It gets a bit personal up here.', 'oops'); lay(); }
      else { c.sfx.trombone(); sc.remove(); box.style.transition = 'transform .8s cubic-bezier(.3,1.5,.5,1)'; box.style.transform = 'rotate(-24deg) translateY(-26px)'; c.finish('Lovely cutting. So, I never closed the bottom. It has been open this whole time.', 'The whole time'); } };
    drag(sc, box, { move: p => { const k = 320 / box.clientWidth, q = { x: p.x * k, y: p.y * k }; go(followPath(pts, i, q, 26)); if (dist(q, pts[i]) > 90 && !warned) { warned = 1; c.say('That is freehand. This is not a freehand cake. Box. Back to the line.', 'tired'); } } });
    sc.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(Math.min(pts.length - 1, i + 8)); } });
    lay();
  },
};

const socks = {
  id: 'socks', step: 'Final step', mood: 'yay', line: 'It is the other sock! From Christmas! That was going to bother me all year.', todo: 'Reunite the socks.',
  hints: ['Drag one sock onto the other sock.', 'They are shy at first. Do it twice.'],
  run(c) {
    const f = calm ? 0 : 1, a = h('button', { class: 's2 grab enter', type: 'button', 'aria-label': 'Christmas sock', style: { left: '6%', top: '14%' } }, art('sock')), b = h('button', { class: 's2 enter', type: 'button', 'aria-label': 'Birthday sock', style: { right: '4%', top: '36%' } }, art('sock')); b.firstChild.style.transform = 'scaleX(-1)'; b.append(NS(HAT)); c.play.append(banner(true), b, a); c.party(70); let n = 0, ox, oy;
    const meet = () => { n++; if (n === 1) { c.sfx.boing(); b.style.transition = 'right .4s,top .4s'; b.style.right = innerWidth > 899 ? '46%' : '48%'; b.style.top = '26%'; a.style.transition = 'left .4s,top .4s'; a.style.left = innerWidth > 899 ? '62%' : '55%'; a.style.top = '44%'; c.say('They have been apart for days. It is awkward. Give them a second and try again.', 'oops'); return; }
      c.sfx.yes(); a.remove(); b.style.transition = 'transform .5s'; b.style.transform = `rotate(${f * 360}deg) scale(1.15)`; c.party(60); c.finish('A pair. That is one Christmas present AND one birthday present. Something fell out, though.', 'Please say gift card', 'yay'); };
    drag(a, c.play, { start: p => { a.style.transition = ''; ox = a.offsetLeft - p.x; oy = a.offsetTop - p.y; }, move: p => { a.style.left = p.x + ox + 'px'; a.style.top = p.y + oy + 'px'; }, end: () => { const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(); if (Math.hypot(A.left - B.left, A.top - B.top) < A.width * .72) meet(); } });
    a.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); meet(); } });
    b.onclick = () => c.say('That one is resting. Bring the other one over.');
  },
};

const bar = {
  id: 'bar', step: 'Step 7 of 3', mood: 'tired', line: 'It is a gift card, but it still thinks it is Christmas. Converting it now. Nobody touch anything.', todo: 'Wait patiently.',
  hints: ['It has been at 99 for a while. I think it wants a push.', 'Drag the yellow handle to the end. Then do it again.'],
  run(c) {
    const fill = h('i'), nub = h('button', { class: 'nub grab', type: 'button', 'aria-label': 'Push the bar to 100', html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' }), track = h('div', { class: 'bar' }, fill, nub), pct = h('div', { class: 'pct' }, '0%'), job = h('p', { class: 'job' }, 'Removing reindeer');
    c.play.append(banner(true), h('div', { class: 'c', style: { top: '44%' } }, h('div', { class: 'panel enter' }, h('h2', {}, 'Converting Christmas to Birthday'), pct, track, job)));
    const pos = p => 4 + p * .84, JOBS = [[0, 'Removing reindeer'], [22, 'Reindeer refused to leave'], [41, 'Replacing snow with confetti'], [63, 'Telling Gary about the party'], [82, 'Gary is bringing Dave'], [97, 'Almost done']]; let p = 0, s = { pct: 0, shoves: 0 }, ready = false;
    const show = x => { fill.style.width = pos(x) + '%'; nub.style.left = pos(x) + '%'; pct.textContent = Math.floor(x) + '%'; };
    c.frame(dt => { p = Math.min(99, p + dt * (p > 80 ? 11 : 24)); show(p); job.textContent = JOBS.filter(j => j[0] <= p).pop()[1]; if (p >= 99) { c.later(() => { job.textContent = 'Still 99. Any moment now.'; c.say('It does this.', 'smug'); }, 2200); c.later(() => { job.textContent = 'Have you tried pushing it?'; nub.classList.add('on'); ready = true; c.todo('Push it to 100.'); c.say('Fine. Push it. Physically. I will not tell anyone.', 'tired'); }, 5200); return false; } });
    const drop = x => { if (!ready || c.over) return; s = barDrop(x, s.shoves); if (s.done) { ready = false; nub.classList.remove('on'); let k = 100; const over = () => { k += 7; pct.textContent = k + '%'; fill.style.width = Math.min(130, pos(k)) + '%'; c.sfx.tick(); if (k < 142) c.later(over, 70); else { job.textContent = 'Birthday installed. Slightly too much birthday.'; c.party(60); c.finish('A hundred and forty-two percent birthday. We will not be putting that back.', 'Give me the card'); } }; over(); } else { if (x >= 100) { c.sfx.boing(); c.say('It slid back! Rude. Once more, with feeling.', 'oops'); } fill.style.transition = nub.style.transition = 'width .4s,left .4s'; show(99); c.later(() => { fill.style.transition = nub.style.transition = ''; }, 420); } };
    let at = 99; drag(nub, track, { move: q => { if (!ready) return; at = clamp((q.x / track.clientWidth * 100 - 4) / .84, 60, 101); if (at > 99) at = 100; show(at); }, end: () => drop(at) });
    nub.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); drop(100); } });
  },
};

const inspect = {
  id: 'inspect', step: 'Step 8 of 3', mood: 'loupe', line: 'We cannot hand this over until it is authenticated. I am an expert as of this morning.', todo: 'Find 3 signs that it is a real gift.',
  hints: ['Drag the magnifying glass around. Pause when you see writing.', 'One top left, one on the right, one near the bottom.'],
  run(c) {
    const F = [[24, 24, 'Glitter: genuine. Will never come off', 'Authentic glitter. That is in your carpet until you move.'], [77, 45, '142% birthday, traces of pine', 'Mostly birthday. Traces of pine. That checks out.'], [36, 78, 'Tape: vintage. From tuesday', 'Hand applied tape. You can tell by the panic.']];
    const got = new Set(), under = h('div', { class: 'under' }, ...F.map(f => h('p', { style: { left: f[0] + '%', top: f[1] + '%' } }, f[2]))), lens = h('div', { class: 'lens' }), m = h('div', { class: 'mystery grab enter', tabindex: 0, role: 'application', 'aria-label': 'Mystery card. Drag to inspect, or press Enter to find the next clue' }, h('div', { class: 'q' }, '?'), under, lens), tally = h('p', { class: 'tag', style: { rotate: '-1.5deg', marginTop: '18px' } }, 'Evidence: 0 of 3');
    c.play.append(banner(true), h('div', { class: 'c', style: { top: '44%' } }, m, tally)); let near = -1, since = 0, pos = null;
    const find = i => { if (got.has(i) || c.over || stamped) return; got.add(i); c.sfx.plink(); c.say(F[i][3], 'loupe'); tally.textContent = `Evidence: ${got.size} of 3`; if (got.size === 3) c.later(stamp, 1500); };
    let stamped = false; const stamp = () => { stamped = true; m.append(h('div', { class: 'stamp', html: '<s>Christmas</s><br>Birthday gift<br>Authentic' })); c.sfx.thud(); c.party(50); c.finish('It is real! It is the real, real thing! I stamped it a bit hard, so ignore the rattling.', 'What rattling', 'yay'); };
    const mv = p => { pos = p; m.style.setProperty('--lx', p.x + 'px'); m.style.setProperty('--ly', p.y + 'px'); };
    drag(m, m, { start: mv, move: mv });
    c.frame(dt => { if (!pos) return; const w = m.clientWidth, y = m.clientHeight, k = F.findIndex(f => Math.hypot(f[0] / 100 * w - pos.x, f[1] / 100 * y - pos.y) < 40); since = k === near ? since + dt : 0; near = k; if (k >= 0 && since > .4) find(k); });
    m.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const i = [0, 1, 2].find(x => !got.has(x)); if (i !== undefined) { mv({ x: F[i][0] / 100 * m.clientWidth, y: F[i][1] / 100 * m.clientHeight }); find(i); } } });
  },
};

const card = (amt, no) => h('div', { class: 'card real' }, h('div', { class: 'brand' }, 'The RealReal'), h('div', { class: 'kind' }, 'Gift card'), amt, h('div', { class: 'no' }, no));
const digits = {
  id: 'digits', step: 'Actual final step', mood: 'oops', line: 'The stamp knocked the numbers loose. They are all there. They are just not in order.', todo: 'Tap the card to shake it.',
  hints: ['Tap the card. Keep tapping. It has to land somewhere.', 'If it says 510, please do not screenshot it.'],
  run(c) {
    const S = ['$051', '$015', '$501', '$510', '$150'], SAY = [, 'Fifteen dollars. Technically still a gift. Again.', 'Five hundred and one! No. Quickly, tap it again.', 'Five hundred and TEN? Do not get attached. Tap it. Tap it now.']; let i = 0, busy = false; const amt = h('div', { class: 'amt' }, S[0]), b = h('button', { class: 'obj enter', type: 'button', 'aria-label': 'Shake the card' }, card(amt, 'Digits may shift in transit'));
    c.play.append(banner(true), h('div', { class: 'c', style: { top: '44%' } }, b));
    b.onclick = () => { if (busy || c.over) return; busy = true; i++; c.sfx.boing(); b.classList.remove('enter', 'jig'); void b.offsetWidth; b.classList.add('jig'); c.later(() => { amt.textContent = S[i]; busy = false; if (i === 4) { c.sfx.yes(); c.finish('One hundred and fifty. There it is. Nobody breathe on it.', 'Gently now', 'yay'); } else c.say(SAY[i], i > 1 ? 'oops' : 'tired'); }, 320); };
  },
};

window.gift = startGift({
  id: 'birthday', muse: 'bday', colors: COLORS, preload: ['cake', 'jar', 'bgift', 'sock', 'tree', 'santa', 'deer', 'wreath', 'cracker', 'bg-bday-p', 'bday-smug', 'bday-oops', 'bday-tired', 'bday-yay', 'bday-loupe'],
  bribe: ['Bribe her for a hint', 'Bribe her again'],
  intro: {
    line: 'Merry Chr... wait. It is your BIRTHDAY? Today? Nobody told me. It is fine. Everything is fine.', todo: '', go: 'It is my birthday', tune: 'mixup',
    scene: ({ names }) => [banner(false), h('div', { class: 'c' }, h('div', { class: 'g enter' }, art('bgift', '', 'A badly wrapped present in Christmas tree paper'), h('div', { class: 'tag enter' }, h('b', {}, 'To: ', h('s', {}, 'Santa'), ` ${names.to || 'You'}`), h('br'), 'Merry ', h('s', {}, 'Christmas'), ' Birthday', names.from ? h('br') : null, names.from ? `From: ${names.from}` : null)))],
  },
  stages: [convert, sprinkles, candles, age, cut, socks, bar, inspect, digits],
  end: {
    step: 'Step 1 of 1. Done.', tune: 'bday', again: 'Put it back in the box', line: 'One hundred and fifty dollars! Happy birthday! And also, if anyone asks, merry Christmas!',
    card: names => h('div', { class: 'c final' }, card(h('div', { class: 'amt' }, '$150'), 'Card number arriving privately'), h('div', { class: 'note' }, h('b', {}, `Happy birthday${names.to ? ', ' + names.to : ''}`), `Your real card is coming straight from ${names.from || 'the person who sent you this'}. Noelle is not allowed to handle numbers any more.`, h('small', {}, 'A homemade gift page. Not made by or affiliated with The RealReal.'))),
  },
});
