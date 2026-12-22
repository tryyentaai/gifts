// Tiny synth. No audio files.
let ac, muted = false;
const ctx = () => (ac ||= new (window.AudioContext || window.webkitAudioContext)());
export const setMuted = m => { muted = m; };
export const wake = () => { try { ctx().resume(); } catch {} };
function tone(f, t = 0, d = .18, type = 'triangle', g = .12, to) {
  if (muted) return;
  try {
    const c = ctx(), o = c.createOscillator(), v = c.createGain(), s = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d);
    v.gain.setValueAtTime(0, s); v.gain.linearRampToValueAtTime(g, s + .012); v.gain.exponentialRampToValueAtTime(.0008, s + d);
    o.connect(v).connect(c.destination); o.start(s); o.stop(s + d + .03);
  } catch {}
}
function noise(d = .16, f = 2400, g = .12) {
  if (muted) return;
  try {
    const c = ctx(), b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
    const n = c.createBufferSource(), q = c.createBiquadFilter(), v = c.createGain();
    n.buffer = b; q.type = 'bandpass'; q.frequency.value = f; v.gain.value = g; n.connect(q).connect(v).connect(c.destination); n.start();
  } catch {}
}
const N = { G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, C6: 1047 };
const tune = (s, beat = .2) => { let t = 0; for (const x of s.split(' ')) { const [n, l = 1] = x.split(':'); if (N[n]) tone(N[n], t, beat * l * 1.5, 'triangle', .13); t += beat * l; } };
export const sfx = {
  tap: () => tone(620, 0, .07), pop: () => tone(300, 0, .16, 'sine', .22, 900), boing: () => tone(170, 0, .4, 'sine', .2, 90),
  rip: () => noise(.2, 1900, .22), tick: () => noise(.05, 3800, .14), plink: () => { tone(1500, 0, .12); tone(1900, .12, .1); tone(2200, .2, .08); },
  no: () => { tone(220, 0, .14, 'square', .05); tone(165, .14, .24, 'square', .05); }, yes: () => { tone(523, 0, .1); tone(784, .1, .22); },
  thud: () => tone(120, 0, .25, 'sine', .3, 50), blow: () => noise(.35, 700, .2),
  ta: () => tune('C5 E5 G5 C6:3', .12), trombone: () => { [311, 294, 277].forEach((f, i) => tone(f, i * .3, .28, 'sawtooth', .05)); tone(262, .9, .9, 'sawtooth', .05, 235); },
  xmas: () => tune('E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4'),
  bday: () => tune('G4:.75 G4:.25 A4 G4 C5 B4:2 G4:.75 G4:.25 A4 G4 D5 C5:3', .27),
  mixup: () => tune('E5 E5 E5:2 E5 E5 E5:2 - G4:.75 G4:.25 A4 G4 C5 B4:3', .22),
};
