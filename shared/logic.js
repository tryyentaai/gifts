// Pure puzzle rules. No DOM in here, so tests/logic.test.mjs can run it in Node.

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Hints escalate; once they run out the muse will do the step herself. Nobody gets stuck. */
export function hintState(hints, used) {
  if (used < hints.length) return { text: hints[used], skip: false };
  return { text: null, skip: true };
}

export const LOCK_CODE = [4, 5, 1]; // bows pulled, tape peeled, socks owned
export const turnWheel = (v, by) => (v + by + 10) % 10;
export const lockOpens = w => w.length === LOCK_CODE.length && w.every((n, i) => n === LOCK_CODE[i]);

/** Calendar pages in the order they tear off. 25 goes by so fast it lands on the floor. */
export const CALENDAR = ['21', '22', '23', '24', '24\u00BD', '24\u00BE', '25', '26'];
export const calendarTear = i => {
  const torn = CALENDAR[i];
  return { torn, showing: CALENDAR[i + 1], overshot: CALENDAR[i + 1] === '26' };
};

/** Tree pose: an upside-down pendulum. Each fall makes the next try gentler. */
export function poseStep(s, dt, push = 0) {
  const ease = 1 / (1 + 0.5 * s.falls);
  const v = clamp(s.v + (s.a * 1.5 * ease + s.wind * ease) * dt + push, -60, 60);
  const a = s.a + v * dt;
  if (Math.abs(a) > 32) return { ...s, a: 0, v: 0, held: s.held * 0.5, falls: s.falls + 1, fell: true };
  return { ...s, a, v: v * (1 - 0.6 * dt), held: s.held + dt, fell: false };
}
export const POSE_GOAL = 9; // seconds

/** Scissors only move forward along the dotted line, and only when the finger is near it. */
export function followPath(points, i, p, reach) {
  let n = i;
  for (let k = i + 1; k < Math.min(points.length, i + 12); k++) if (dist(points[k], p) <= reach) n = k;
  return n;
}

/** Whatever you enter, the form decides you are 29. */
export const formAge = v => v + Math.sign(29 - v) * Math.min(Math.abs(29 - v), Math.max(1, Math.ceil(Math.abs(29 - v) / 9)));

/** The bar sticks at 99. First shove snaps back, second one sticks. */
export const barDrop = (pct, shoves) => pct >= 100 && shoves >= 1 ? { pct: 100, shoves: shoves + 1, done: true } : { pct: 99, shoves: shoves + (pct >= 100 ? 1 : 0), done: false };

/** Reads #to=..&from=.. (the part after # never leaves the browser). */
export function readNames(hash) {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const tidy = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  return { to: tidy(q.get('to')), from: tidy(q.get('from')) };
}

export const resumeAt = (saved, total) => { const n = Number(saved); return Number.isInteger(n) && n > 0 && n < total ? n : 0; };
