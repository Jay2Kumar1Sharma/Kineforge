// Original music and sound effects, synthesised here: free, no licence to track, always exactly on the beat.
import fs from 'node:fs';
const SR = 44100, TAU = Math.PI * 2;
let seed = 7; const noise = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648) - 1;
const hz = m => 440 * 2 ** ((m - 69) / 12);
export const STYLES = {
  punchy: { root: 33, prog: [0, 0, -4, -2], bass: [1, 0, 1, 1, 0, 1, 1, 0], kick: 'four', drive: 1.6, cut: 520, pad: .05, pluck: .10, stab: .22, hat: .10 },
  sleek: { root: 36, prog: [0, -4, 3, -2], bass: [1, 0, 0, 1, 0, 0, 1, 0], kick: 'four', drive: 1.1, cut: 380, pad: .11, pluck: .17, stab: .07, hat: .07 },
  bold: { root: 31, prog: [0, 0, 3, -2], bass: [1, 1, 1, 1, 1, 1, 1, 1], kick: 'four', drive: 2.4, cut: 760, pad: .04, pluck: .06, stab: .28, hat: .12 },
};
export function makeAudio({ scenes, bpm, total, style = 'sleek', cues, file, sfxOnly = false, musicLevel = 1, effectsLevel = 1, loop = false }) {
  const N = Math.ceil(total * SR), L = new Float32Array(N), R = new Float32Array(N), FL = new Float32Array(N), FR = new Float32Array(N), B = 60 / bpm, st = STYLES[style] || STYLES.sleek; seed = 7;
  // in a loop, whatever rings on past the end is heard at the start
  const put = (t, len, fn, g = 1, pan = 0, l = L, r = R) => { const a = Math.round(t * SR), n = Math.round(len * SR), gl = g * Math.min(1, 1 - pan), gr = g * Math.min(1, 1 + pan); for (let i = loop ? 0 : Math.max(0, -a); i < n && (loop || a + i < N); i++) { const v = fn(i / SR, i / n), k = loop ? (a + i + N) % N : a + i; l[k] += v * gl; r[k] += v * gr; } };
  const kick = (t, g = .9) => { let p = 0; put(t, .32, x => { p += (46 + 130 * Math.exp(-x * 38)) / SR; return Math.sin(TAU * p) * Math.exp(-x * 9) + noise() * .25 * Math.exp(-x * 400); }, g); };
  const clap = (t, g) => { let lp = 0, hp = 0; put(t, .22, x => { const n = noise(); lp += (n - lp) * .45; hp += (lp - hp) * .09; const e = (x < .03 ? Math.abs(Math.sin(x * 330)) : 1) * Math.exp(-x * 19); return (lp - hp) * e; }, g); };
  const hat = (t, g, len = .05) => { let p = 0; put(t, len, x => { const n = noise(), h = n - p; p = n; return h * Math.exp(-x * 70); }, g, .15); };
  const saw = (f, x) => 2 * ((f * x) % 1) - 1;
  const bass = (t, m, len, g) => { let a = 0, b = 0; const f = hz(m); put(t, len, (x, k) => { const c = 1 - Math.exp(-TAU * (st.cut * (.35 + Math.exp(-x * 11))) / SR), s = Math.tanh((saw(f, x) + saw(f * 1.006, x)) * .5 * st.drive); a += (s - a) * c; b += (a - b) * c; return (b * .8 + Math.sin(TAU * f * x) * .6) * Math.min(1, x * 300) * Math.min(1, (1 - k) * 12); }, g); };
  const pluck = (t, m, g, pan) => { const f = hz(m); for (const [d, k] of [[0, 1], [B * .75, .38], [B * 1.5, .16]]) put(t + d, .5, x => (Math.sin(TAU * f * x) + .35 * Math.sin(TAU * f * 2 * x) * Math.exp(-x * 9) + .12 * Math.sin(TAU * f * 3 * x) * Math.exp(-x * 16)) * Math.exp(-x * 8) * Math.min(1, x * 500), g * k, d ? -pan : pan); };
  const chord = (t, ms, len, g, br = .05) => ms.forEach((m, i) => { let a = 0; const f = hz(m); put(t, len, (x, k) => { const s = saw(f, x) + saw(f * 1.007, x); a += (s - a) * br; return a * .3 * Math.min(1, k * 20) * Math.min(1, (1 - k) * 6); }, g, (i - 1) * .4); });
  if (!file && !sfxOnly) {
    const beats = Math.round(total / B), lastT = scenes.at(-1).t0, eng = b => { const t = b * B, s = scenes.findLast(s => t >= s.t0 - 1e-6); return { s, first: s === scenes[0], last: s === scenes.at(-1), quiet: s.energy === 'low' || (s.type === 'approve' && t < s.t0 + 3 * B - 1e-6) }; };
    for (let b = 0; b < beats; b++) { const t = b * B, e = eng(b), bar = Math.floor(b / 4) % 4, rt = st.root + st.prog[bar], end = !loop && t >= total - 2 * B - 1e-6, minor = [0, 3, 7].map(x => x + rt + 24);
      if (end) { if (Math.abs(t - (total - 2 * B)) < 1e-3) { chord(t, minor, 2 * B, .22, .04); kick(t, .8); } continue; }
      if (!e.quiet) { kick(t, .85); if (b % 2) clap(t, .42); hat(t + B / 2, st.hat); if (!e.first) { hat(t + B / 4, st.hat * .5); hat(t + B * .75, st.hat * .5); } } else if (b % 2 === 0) kick(t, .45);
      for (let h = 0; h < 2; h++) if (st.bass[(b * 2 + h) % 8] && !e.quiet) bass(t + h * B / 2, rt + ((b * 2 + h) % 8 === 6 ? 12 : 0), B * .46, .5);
      const arp = [0, 7, 12, 15, 12, 7, 19, 12]; for (let h = 0; h < 2; h++) pluck(t + h * B / 2, rt + 36 + arp[(b * 2 + h) % 8], st.pluck * (e.quiet ? 1.2 : 1), h ? .35 : -.35);
      if (b % 4 === 0) chord(t, minor, Math.min(4 * B, total - t), st.pad * 2.2, .03); if (st.stab && b % 4 === 2 && !e.quiet) chord(t + B / 2, minor.map(x => x + 12), B * .3, st.stab, .2); }
    for (let i = 0; i < N; i++) { const p = (i / SR % B) / B, on = !eng(Math.floor(i / SR / B)).quiet, d = on ? .45 + .55 * Math.min(1, p * 2.6) : 1; L[i] *= d + (1 - d) * .55; R[i] *= d + (1 - d) * .55; }
  }
  const fx = (t, l, f, g, pan = 0) => put(t, l, f, g, pan, FL, FR);
  const swish = (t, len, up, g) => { let a = 0, b = 0; fx(t, len, (x, k) => { const c = .02 + .3 * (up ? k * k : Math.sin(Math.PI * k)); a += (noise() - a) * c; b += (a - b) * c * .3; return (a - b) * (up ? k ** 2 : Math.sin(Math.PI * k) ** 1.5) * 1.6; }, g); };
  const ping = (t, f, g, d = 9) => fx(t, .7, x => (Math.sin(TAU * f * x) + .3 * Math.sin(TAU * f * 2.01 * x)) * Math.exp(-x * d) * Math.min(1, x * 900), g);
  const boom = (t, g) => { let p = 0; fx(t, 1.3, x => { p += (34 + 60 * Math.exp(-x * 9)) / SR; return Math.sin(TAU * p) * Math.exp(-x * 3.2) + noise() * .16 * Math.exp(-x * 7); }, g); };
  const SFX = { whoosh: c => swish(c.at - .28, .56, false, .5), riser: c => swish(c.at, c.len, true, .3), type: c => { for (let t = 0; t < c.len; t += .062) fx(c.at + t + noise() * .008, .018, x => noise() * Math.exp(-x * 420), .16 + .05 * noise()); }, tick: c => { ping(c.at, 700 * 2 ** ([0, 3, 5, 7, 10, 12][(c.p || 0) % 6] / 12), .13, 14); fx(c.at, .05, x => noise() * Math.exp(-x * 160), .16); }, pop: c => fx(c.at, .12, x => Math.sin(TAU * (420 + 900 * x * 6) * x) * Math.exp(-x * 32), .3), click: c => { fx(c.at, .03, x => noise() * Math.exp(-x * 260), .5); fx(c.at + .06, .02, x => noise() * Math.exp(-x * 300), .3); }, chime: c => { ping(c.at, 1046, .13, 5); ping(c.at + .09, 1568, .12, 4.5); }, hit: c => boom(c.at, .5), impact: c => { boom(c.at, .85); swish(c.at, .9, false, .16); } };
  for (const c of cues) SFX[c.s]?.(c);
  const O = Buffer.alloc(44 + N * 4); O.write('RIFF', 0); O.writeUInt32LE(36 + N * 4, 4); O.write('WAVEfmt ', 8); O.writeUInt32LE(16, 16); O.writeUInt16LE(1, 20); O.writeUInt16LE(2, 22); O.writeUInt32LE(SR, 24); O.writeUInt32LE(SR * 4, 28); O.writeUInt16LE(4, 32); O.writeUInt16LE(16, 34); O.write('data', 36); O.writeUInt32LE(N * 4, 40);
  for (let i = 0; i < N; i++) { const f = loop ? Math.min(1, i / 90, (N - i) / 90) : Math.min(1, (N - i) / (SR * .25)); O.writeInt16LE(Math.round(Math.tanh((L[i] * .62 * musicLevel + FL[i] * effectsLevel) * .8) * f * 32000), 44 + i * 4); O.writeInt16LE(Math.round(Math.tanh((R[i] * .62 * musicLevel + FR[i] * effectsLevel) * .8) * f * 32000), 46 + i * 4); }
  return O;
}
export const writeAudio = (path, o) => fs.writeFileSync(path, makeAudio(o));
