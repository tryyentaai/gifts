import { startGift, h, art, drag, scratch, calm, confetti } from '../shared/engine.js';
import { calendarTear, CALENDAR, turnWheel, lockOpens, poseStep, POSE_GOAL } from '../shared/logic.js';

const COLORS = ['#a81e3a', '#fff4e3', '#d9a441', '#f6c9c4', '#2f7a63'];
const gift = (...kids) => h('div', { class: 'c' }, h('div', { class: 'g enter', style: { position: 'relative' } }, art('gift'), ...kids));
const chev = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const inside = (p, el, pad = 0) => { const r = el.getBoundingClientRect(); return p.cx > r.left - pad && p.cx < r.right + pad && p.cy > r.top - pad && p.cy < r.bottom + pad; };

const bows = {
  id: 'bows', step: 'Step 1 of 1', mood: 'hi', line: 'Opening it is simple. One bow. You pull it. We all go home.', todo: 'Pull off the bow.',
  hints: ['Grab the bow and drag it right off the box. Commit to it.', 'Keep pulling bows until there are no bows. I did not say it was a good system.'],
  run(c) {
    const SIZE = [1, .7, .44, .22], SAY = ['There was a backup bow. Very normal. Pull that one.', 'A third bow. I was in a mood that day.', 'And one tiny bow. For morale.'];
    const box = gift(); c.play.append(box); let n = 0, sprung = false;
    const add = () => {
      const b = h('button', { class: 'bow grab', type: 'button', 'aria-label': `Bow ${n + 1}`, style: { '--s': SIZE[n] } }, art('bow'));
      const off = (dx, dy) => {
        if (n === 2 && !sprung) { sprung = true; b.classList.add('back'); b.style.transform = ''; c.sfx.boing(); c.say('Elastic. That one is on elastic. Again.', 'oops'); return; }
        b.classList.add('fly'); b.style.transform = `translate(${dx * 4}px,${dy * 4 - 80}px) rotate(${dx}deg)`; b.style.pointerEvents = 'none'; c.sfx.pop(); n++;
        c.later(() => b.remove(), 800);
        if (n < 4) { c.say(SAY[n - 1], n === 2 ? 'tired' : 'smug'); add(); } else c.finish('Four bows. Remember that number. No reason.', 'Is it open now?');
      };
      drag(b, c.play, {
        start: () => b.classList.remove('back'),
        move: p => { b.style.transform = `translate(${p.dx}px,${p.dy}px) rotate(${p.dx / 9}deg)`; },
        end: p => { const d = Math.hypot(p.dx, p.dy); if (d > 85) off(p.dx, p.dy); else { b.classList.add('back'); b.style.transform = ''; c.sfx.boing(); if (d < 8) c.say('Pull. Not poke. It is a bow, not a doorbell.'); } },
      });
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); off(40, -40); } });
      box.firstChild.append(b);
    };
    add();
  },
};

const tape = {
  id: 'tape', step: 'Step 2 of 1', mood: 'oops', line: 'Ah. There is some tape. I may have used a little tape.', todo: 'Peel off every piece of tape.',
  hints: ['It is stuck to your finger now. Tape has to be wiped off on something.', 'Drag each piece onto me. Yes, me. I know what I am. I am the wall.'],
  run(c) {
    const box = gift(); c.play.append(box); const g = box.firstChild;
    const spots = [[4, 14, -14], [52, 8, 9], [-6, 52, -38], [60, 54, 24], [26, 78, -4]]; let wiped = 0, left = 5, retaped = false, missed = 0;
    const tapeOn = i => {
      const [x, y, r] = spots[i], t = h('button', { class: 'tape grab', type: 'button', 'aria-label': 'Piece of tape', style: { left: x + '%', top: y + '%', rotate: r + 'deg' } }); g.append(t); let ox, oy;
      const wipe = p => {
        const m = c.muse.getBoundingClientRect(); t.remove(); c.sfx.rip(); wiped++; left--;
        const s = h('i', { class: 'tape stuck', style: { position: 'fixed', zIndex: 3, left: (p ? p.cx - 52 : m.left + m.width * (.25 + .1 * wiped)) + 'px', top: (p ? p.cy - 23 : m.top + 30 + wiped * 14) + 'px', rotate: r * 2 + 'deg' } });
        document.body.append(s); c.onClean(() => s.remove());
        if (left === 0) return c.finish('Five pieces of tape, all of them on velvet. Dry clean only. Five. Write that down.', 'Moving on');
        if (wiped === 3 && !retaped) { retaped = true; left++; c.later(() => { tapeOn(i); c.sfx.tick(); c.say('Oh! I put one back. Sorry. Reflex.', 'oops'); }, 900); }
        c.say(['Excuse me. That is my good velvet.', 'You are doing this on purpose.', 'Fine. I am the wall now.', 'I can feel it in my hair.', 'One left. I am mostly tape.'][Math.min(wiped - 1, 4)], wiped > 1 ? 'tired' : 'oops');
      };
      drag(t, g, {
        start: p => { t.classList.remove('back'); ox = t.offsetLeft - p.x; oy = t.offsetTop - p.y; c.sfx.rip(); if (!wiped) c.say('It is stuck to you now. Wipe it on something. Not me.', 'oops'); },
        move: p => { t.style.left = p.x + ox + 'px'; t.style.top = p.y + oy + 'px'; },
        end: p => { if (inside(p, c.muse, 12)) wipe(p); else { t.classList.add('back'); t.style.left = x + '%'; t.style.top = y + '%'; if (++missed % 2 === 0) c.say('It went straight back on. It misses the box. Wipe it on something soft.'); } },
      });
      t.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wipe(); } });
    };
    spots.forEach((_, i) => tapeOn(i));
  },
};

const calendar = {
  id: 'calendar', step: 'Step 3 of 2', mood: 'smug', line: 'The box is date locked. It only opens on the 25th. It has very strong feelings.', todo: 'Tear the calendar to 25.',
  hints: ['We went past it. The 25 is on the floor with the other pages.', 'Tap the red page in the pile. Red. The number is 25.'],
  run(c) {
    let i = 0, over = false;
    const num = h('span', {}, CALENDAR[0]), cal = h('button', { class: 'cal enter', type: 'button', 'aria-label': 'Tear off a calendar page' }, h('b', {}, 'DECEMBER'), num);
    c.play.append(h('div', { class: 'c', style: { top: '36%' } }, cal));
    const LINES = { 1: 'Satisfying, is it not? Keep going.', 3: 'Nearly. The 24th.', 4: 'Twenty-four and a half. It is a very detailed calendar.', 5: 'Twenty-four and three quarters. Do not look at me.' };
    cal.onclick = () => {
      if (over) { c.sfx.no(); cal.classList.remove('jig'); void cal.offsetWidth; cal.classList.add('jig'); c.say('It is the 26th in there. Christmas is over. Find the 25.', 'tired'); return; }
      const t = calendarTear(i); i++; c.sfx.rip(); num.textContent = t.showing; page(t.torn, i);
      if (t.overshot) { over = true; c.say('Stop! You went past it! Now it is the 26th and everything is half off!', 'oops'); c.todo('Find the 25 on the floor.'); } else if (LINES[i]) c.say(LINES[i]);
    };
    const page = (n, k) => {
      const hot = n === '25', W = c.play.clientWidth, H = c.play.clientHeight, wide = innerWidth >= 900, x0 = wide ? .33 : .4;
      const slot = [0, 3, 1, 4, 2, 5, .5][k - 1], cols = 3, cw = wide ? 96 : (W * (1 - x0) - 92) / 2;
      const x = W * x0 + (slot % cols) * cw, y = H - 176 + Math.floor(slot / cols) * 78 + (hot ? -38 : 0);
      const p = h('button', { class: 'page' + (hot ? ' hot' : '') + (n.length > 2 ? ' long' : ''), type: 'button', 'aria-label': `Torn page, ${n}`, style: { left: '42%', top: '30%', zIndex: hot ? 1 : k + 2 } }, n);
      p.onclick = () => {
        if (!over) return c.say('Leave the floor alone. We are tearing.');
        if (!hot) { c.sfx.no(); p.style.top = H - 86 + 'px'; p.style.left = Math.min(W - 80, p.offsetLeft + (p.offsetLeft > W * .7 ? -46 : 40)) + 'px'; return c.say(`That is the ${n}. Nothing has ever happened on the ${n}.`); }
        c.sfx.yes(); p.remove(); num.textContent = '25'; c.finish('You taped Christmas back on. The box believes you. It is not very bright.', 'What next');
      };
      c.play.append(p); requestAnimationFrame(() => requestAnimationFrame(() => { p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.rotate = (k * 37 % 50 - 25) + 'deg'; }));
    };
  },
};

const nice = {
  id: 'nice', step: 'Step 4 of 3', mood: 'smug', line: 'Paperwork. It is a legal thing. Just answer honestly.', todo: 'Complete Form 1225.',
  hints: ['The Yes button gets nervous. It also gets tired. Keep chasing.', 'Or try the other button. Honesty counts for a lot around here.'],
  run(c) {
    let d = 0, n = 0; const yes = h('button', { class: 'main', type: 'button' }, 'Yes, very'), no = h('button', { class: 'main', type: 'button', style: { background: '#12382f' } }, 'Define nice');
    const pen = h('div', { style: { position: 'relative', height: '170px', marginTop: '14px' } }, yes, no);
    Object.assign(yes.style, { position: 'absolute', left: '4%', top: '8px', transition: 'left .22s,top .22s,rotate .22s' }); Object.assign(no.style, { position: 'absolute', right: '4%', bottom: '0' });
    c.play.append(h('div', { class: 'c' }, h('div', { class: 'panel enter' }, h('h2', {}, 'Form 1225: Have you been nice this year?'), pen)));
    const SPOT = [['56%', '4px'], ['8%', '112px'], ['34%', '56px'], ['58%', '18px'], ['4%', '60px']], SAY = ['It does that.', 'It is shy. Try being nicer. That is the whole point of the form.', 'Ooh, so close. I am enjoying this.', 'It is slowing down. Its little legs.', 'One more. It is wheezing.'];
    let quiet = 0;
    const dodge = () => { if (d >= 5 || c.over || Date.now() < quiet) return false; quiet = Date.now() + 260; [yes.style.left, yes.style.top] = SPOT[d]; yes.style.rotate = (d % 2 ? -5 : 5) + 'deg'; c.sfx.boing(); c.say(SAY[d], 'smug'); d++; if (d === 5) yes.textContent = 'Fine. Yes.'; return true; };
    yes.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') dodge(); });
    yes.onclick = () => { if (d >= 5 && Date.now() >= quiet) { c.sfx.yes(); c.finish('Approved. It was too tired to run a background check.', 'Thank you?'); } else dodge(); };
    no.onclick = () => { n++; c.sfx.tap(); if (n === 1) { no.textContent = 'It was one time'; c.say('Interesting. Go on.', 'smug'); } else if (n === 2) { no.textContent = 'They deserved it'; c.say('I am writing this down.', 'oops'); } else c.finish('Honesty. That is technically nice. Approved, but I am watching you.', 'Reasonable'); };
  },
};

const pattern = (g, w, hh, bg, draw) => { g.fillStyle = bg; g.fillRect(0, 0, w, hh); const s = w / 6; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { g.save(); g.translate(x * s + (y % 2 ? s / 2 : 0), y * s); draw(g, s, x + y); g.restore(); } };
const star = (g, s) => { g.fillStyle = '#fff4e3'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * .628, r = i % 2 ? s * .09 : s * .22; g.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } g.fill(); };
const pine = (g, s) => { g.fillStyle = '#f6c9c4'; for (const k of [0, 1]) { g.beginPath(); g.moveTo(0, -s * .26 + k * s * .16); g.lineTo(s * .18, s * .02 + k * s * .16); g.lineTo(-s * .18, s * .02 + k * s * .16); g.fill(); } };
const paper = {
  id: 'paper', step: 'Step 5 of 4', mood: 'hi', line: 'At last, the paper. Go wild. Rip it. This is the good part.', todo: 'Rub to rip off the paper.',
  hints: ['Scrub it with your finger, like a lottery ticket.', 'Yes, all three layers. Paper was on sale.'],
  run(c) {
    const wrap = h('div', { class: 'wrap g enter' }, h('p', { class: 'up' }, 'This side up. Probably.')); c.play.append(h('div', { class: 'c' }, wrap));
    const L = [
      { need: .3, paint: (g, w, y) => { g.fillStyle = '#c99e68'; g.fillRect(0, 0, w, y); g.fillStyle = '#5a3a17'; g.textAlign = 'center'; g.font = `400 ${w * .085}px Shrikhand, Georgia, serif`; ['This is the last layer.', 'Probably.'].forEach((t, i) => g.fillText(t, w / 2, y * (.46 + i * .13))); } },
      { need: .4, paint: (g, w, y) => pattern(g, w, y, '#1d5748', pine), say: 'Second layer. The first one looked lonely.', m: 'smug' },
      { need: .5, paint: (g, w, y) => pattern(g, w, y, '#a81e3a', star), say: 'And brown paper. That one is structural.', m: 'tired' }];
    const cs = L.map(() => h('canvas', { class: 'layer' })); wrap.append(...cs); let top = 2;
    const arm = () => L.forEach((l, i) => scratch(cs[i], c.play.clientWidth * (innerWidth > 899 ? .035 : .085), l.paint, r => {
      if (i !== top) return; if (Math.random() < .3) c.sfx.rip();
      if (r > l.need) { top--; cs[i].style.pointerEvents = 'none'; cs[i].style.transition = 'opacity .4s,transform .4s'; cs[i].style.opacity = 0; cs[i].style.transform = 'scale(1.08) rotate(3deg)'; c.sfx.rip(); if (top >= 0) c.say(L[top + 1].say, L[top + 1].m); else { c.party(60); c.finish('A lid! An actual lid! I am as surprised as you are.', 'Open the lid', 'yay'); } }
    }));
    c.later(arm, 60);
  },
};

const sock = {
  id: 'sock', step: 'Final step', mood: 'yay', line: 'Congratulations! You did it! It is a sock. One sock. Goodbye!', todo: 'Enjoy your sock.',
  hints: ['Socks are not usually that lumpy.', 'Tap the sock. Three times. Like you mean it.'],
  run(c) {
    let n = 0; const s = h('button', { class: 'obj', type: 'button', 'aria-label': 'A lumpy sock' }, art('sock', 'fill'));
    const cred = h('div', { class: 'credits' }, h('div', { html: '<h2>The End</h2>Starring: You<br>Bows: You<br>Tape wrangling: You<br>Standing nearby: Noelle<br>One (1) sock: Unknown' }));
    c.play.append(h('div', { class: 'c g' }, h('div', { class: 'enter' }, s)), cred); c.sfx.ta(); c.party(90);
    c.later(() => { cred.style.transition = 'opacity .5s'; cred.style.opacity = 0; c.say('You are still here. Do you not love your sock?', 'oops'); }, calm ? 4000 : 9200);
    s.onclick = () => { n++; cred.remove(); c.sfx.thud(); s.classList.remove('jig'); void s.offsetWidth; s.classList.add('jig');
      if (n === 1) c.say('Careful. That is a dry clean sock.', 'smug'); else if (n === 2) c.say('Did it just clunk? Socks do not clunk.', 'oops');
      else if (n === 3) { c.sfx.pop(); s.replaceChildren(art('lockbox', 'fill')); c.finish('There was a treasure chest in the sock. You own one sock now, by the way. That counts.', 'There is a lock, isn\'t there', 'oops'); } };
  },
};

const lock = {
  id: 'lock', step: 'Step 6 of 5', mood: 'smug', line: 'I set the code myself. Then I forgot it. But I left clues all day.', todo: 'Crack the three digit code.',
  hints: ['Bows you pulled. Different pieces of tape, not counting the one I put back. Socks to your name.', 'Four bows. Five tapes. One sock. 4, 5, 1. I am so tired.'],
  run(c) {
    const w = [0, 0, 0], out = w.map(() => h('output', { 'aria-live': 'polite' }, '0')); let tries = 0, slipped = false;
    const set = (i, by) => { w[i] = turnWheel(w[i], by); out[i].textContent = w[i]; c.sfx.tick(); }, names = ['Bows', 'Tape', 'Socks'];
    const open = h('button', { class: 'main', type: 'button', style: { marginTop: '14px' } }, 'Open it');
    c.play.append(h('div', { class: 'c lockp' }, h('div', { class: 'panel enter' }, art('lockbox', 'chest'), h('div', { class: 'wheels' }, ...w.map((_, i) => h('div', { class: 'wheel' }, h('b', {}, names[i]),
      h('button', { type: 'button', 'aria-label': `${names[i]} up`, html: chev('m18 15-6-6-6 6'), onclick: () => set(i, 1) }), out[i], h('button', { type: 'button', 'aria-label': `${names[i]} down`, html: chev('m6 9 6 6 6-6'), onclick: () => set(i, -1) })))), open)));
    open.onclick = () => {
      if (lockOpens(w)) {
        if (!slipped) { slipped = true; c.sfx.boing(); set(1, 1); return c.say('That was right! And then the middle one slipped. Old lock. Nudge it back.', 'oops'); }
        c.sfx.yes(); return c.finish('Click! Beautiful. That was only the outside lock.', 'The outside lock', 'yay');
      }
      c.sfx.no(); tries++; c.say(['No. How many bows did you pull off? I told you to remember.', 'No. I believe there was tape. A specific amount of tape.', 'No. Somewhere in this room is a sock. Count it.', 'No, but I admire your confidence. The hint button is free.'][Math.min(tries - 1, 3)], 'tired');
    };
  },
};

const pose = {
  id: 'pose', step: 'Step 7 of 5', mood: 'smug', line: 'The inside lock is a wellness lock. It opens when I hold tree pose. Do not let me fall.', todo: 'Tap the side she needs to lean toward.',
  hints: ['If I tip left, tap Lean right. If I tip right, tap Lean left. Small taps.', 'It gets easier each time I hit the floor. I am loosening up.'],
  run(c) {
    document.body.classList.add('nomuse'); c.onClean(() => document.body.classList.remove('nomuse'));
    const fill = h('i'), meter = h('div', { class: 'meter', role: 'progressbar', 'aria-label': 'Balance held' }, fill), fig = h('div', { class: 'pose' }, art('muse-pose', '', 'Noelle in tree pose'));
    let s = { a: 0, v: 0, wind: 6, held: 0, falls: 0 }, push = 0, itch = false, started = false, t = 0;
    const lean = d => () => { push += d * 13; started = true; c.sfx.tap(); };
    const L = h('button', { class: 'main lean', type: 'button', style: { left: '4%' }, onpointerdown: lean(-1) }, 'Lean left'), R = h('button', { class: 'main lean', type: 'button', style: { right: '4%' }, onpointerdown: lean(1) }, 'Lean right');
    [[L, -1], [R, 1]].forEach(([b, d]) => b.addEventListener('click', e => { if (e.detail === 0) lean(d)(); }));
    c.play.append(fig, meter, L, R); const im = fig.firstChild, fit = () => fig.style.setProperty('--pw', im.offsetWidth + 'px'); im.complete ? fit() : im.onload = fit; c.later(fit, 300);
    c.frame(dt => {
      if (c.over) return false; if (!started) return; t += dt; s.wind = Math.sin(t * 1.7) * 11 + Math.sin(t * .6) * 6;
      s = poseStep(s, dt, push); push = 0; fig.style.transform = `rotate(${s.a}deg)`; fill.style.width = Math.min(100, s.held / POSE_GOAL * 100) + '%';
      if (s.fell) { c.sfx.thud(); started = false; c.say(['I meant to do that. Again. Tap when you are ready.', 'The floor is part of the practice. Tap to start again.', 'I have lost a slipper and my inner peace. Again.'][Math.min(s.falls - 1, 2)]); }
      if (!itch && s.held > POSE_GOAL * .62) { itch = true; push = s.a > 0 ? 9 : -9; c.sfx.boing(); c.say('My nose itches. My nose itches! Hold me up!'); }
      if (s.held >= POSE_GOAL) { fig.style.transition = 'transform .5s'; fig.style.transform = ''; c.sfx.yes(); L.remove(); R.remove(); c.finish('Namaste. The chest is open. I need stretchier pants. Speaking of which.', 'Look inside'); return false; }
    });
    c.later(() => started || c.say('Tap either button to begin. I am not getting any younger up here.'), 6000);
  },
};

const card = (amt, no) => h('div', { class: 'card lulu' }, h('div', { class: 'brand' }, 'lululemon'), h('div', { class: 'kind' }, 'Gift card'), amt, h('div', { class: 'no' }, no));
const dollar = {
  id: 'dollar', step: 'Actual final step', mood: 'oops', line: 'A gift card! For one dollar. Well. It is the thought.', todo: 'Spend it wisely.',
  hints: ['Does that decimal point look a bit loose to you?', 'Tap the dot. Between the 1 and the 00. Flick it.'],
  run(c) {
    const dot = h('button', { class: 'dot', type: 'button', 'aria-label': 'A suspicious decimal point' }), amt = h('div', { class: 'amt' }, '$1', dot, '00'); let done = false;
    c.play.append(h('div', { class: 'c' }, h('div', { class: 'enter' }, card(amt, 'Terms: honestly, just enjoy it')))); c.sfx.trombone();
    const nag = () => { if (done) return; dot.classList.remove('jig'); void dot.offsetWidth; dot.classList.add('jig'); c.later(nag, 2200); }; c.later(nag, 6000);
    dot.onclick = () => { if (done) return; done = true; c.sfx.plink(); dot.style.transition = 'transform 1s cubic-bezier(.5,0,.9,.6),opacity 1s,width .5s .4s,margin .5s .4s'; dot.style.transform = 'translate(90px,260px) rotate(400deg)'; dot.style.opacity = 0; dot.style.width = 0; dot.style.margin = 0;
      const r = dot.getBoundingClientRect(); confetti(COLORS, 30, { x: r.left, y: r.top }); c.later(() => c.finish('That was not a decimal point. That was glitter. It gets everywhere.', 'So it says...', 'oops'), 900); };
    amt.onclick = e => { if (e.target !== dot && !done) c.say('Yes, one dollar. You could get a very small sock.', 'smug'); };
  },
};

window.gift = startGift({
  id: 'christmas', muse: 'muse', colors: COLORS, preload: ['gift', 'bow', 'sock', 'lockbox', 'muse-smug', 'muse-oops', 'muse-tired', 'muse-yay', 'muse-pose'],
  bribe: ['Bribe her for a hint', 'Bribe her again'],
  intro: {
    line: 'Welcome! I am Noelle. I wrapped this myself, so it should take you about four seconds.', todo: '', go: 'Open my present', tune: 'xmas',
    scene: ({ names }) => [h('div', { class: 'c' }, h('div', { class: 'g enter' }, h('div', { style: { position: 'relative' } }, art('gift', '', 'A present in red star paper'), h('div', { class: 'bow', style: { '--s': 1 } }, art('bow')))), h('div', { class: 'tag enter' }, h('b', {}, `To: ${names.to || 'You'}`), h('br'), `From: ${names.from || 'Someone who likes you'}`))],
  },
  stages: [bows, tape, calendar, nice, paper, sock, lock, pose, dollar],
  end: {
    step: 'Step 1 of 1. Done.', tune: 'xmas', again: 'Wrap it back up', line: 'One hundred dollars! Merry Christmas! Get the stretchy pants. You have earned the stretchy pants.',
    card: names => h('div', { class: 'c final' }, card(h('div', { class: 'amt' }, '$100'), 'Card number arriving privately'), h('div', { class: 'note' }, h('b', {}, `Merry Christmas${names.to ? ', ' + names.to : ''}`), `Your real card is coming straight from ${names.from || 'the person who sent you this'}. We do not put card numbers on the internet. We have met the internet.`, h('small', {}, 'A homemade gift page. Not made by or affiliated with lululemon.'))),
  },
});
