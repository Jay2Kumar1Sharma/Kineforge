// Every setting a person can choose. Anything left on "auto" is decided here, with a reason they can read.
// Choices are kept in workspace/projects/<brand>/<ad>/brief.json. An explicit choice beats the storyboard; "auto" keeps the storyboard's value if it has one.
import fs from 'node:fs'; import path from 'node:path';
const GLASS = ['orbit', 'approve', 'layers', 'logo'];
export const OPTIONS = {
  placement: { ask: 'Where will it run?', values: { reels: 'Reels, TikTok, Shorts', feed: 'Instagram or Facebook feed', launch: 'X or LinkedIn launch', website: 'Website or presentation' }, auto: () => ['reels', 'vertical video with sound is the best-supported ad format'] },
  goal: { ask: 'What should viewers do?', values: { signup: 'Sign up or start a trial', buy: 'Buy', learn: 'Understand the product', remember: 'Remember the brand' }, auto: () => ['signup', 'the most common goal; it sets the final button'] },
  length: { ask: 'How long, in seconds?', number: [6, 120], hint: '15 or less for ads, 45-90 for a launch', auto: c => c.placement === 'launch' ? [60, 'launch films of 45-90 s break out more often'] : [15, 'films of 15 s or less did best in the launch-video study'] },
  look: { ask: '2D or 3D?', values: { '2d': 'Flat design. Renders several times faster', '3d': 'Depth, metal, ribbons' }, auto: c => c.brand.look ? [c.brand.look, 'set in the brand kit'] : c.brand.product === 'physical' || c.placement === 'launch' || c.placement === 'website' ? ['3d', 'suits physical products, launches and showpieces'] : ['2d', 'fast to make and easy to test in several versions'] },
  theme: { ask: 'Background theme?', values: { dark: 'Dark throughout', light: 'Light throughout', brand: 'Main brand colour throughout', bright: 'Bright brand colour throughout', mixed: 'Changes from scene to scene' }, auto: c => c.brand.theme ? [c.brand.theme, 'set in the brand kit'] : c.look === '3d' ? ['dark', 'metal and glass stand out most on dark'] : ['light', 'keeps flat text easiest to read'] },
  glass: { ask: 'Liquid glass? (3D only)', values: { none: 'None', some: 'In a few scenes', all: 'Wherever it fits' }, auto: c => c.look === '3d' ? ['some', 'it stays special when used in a few scenes'] : ['none', 'glass needs 3D'] },
  formats: { ask: 'Which shapes? (separate with commas)', list: ['9x16', '4x5', '1x1', '16x9'], auto: c => [{ reels: ['9x16'], feed: ['4x5'], launch: ['16x9'], website: ['16x9'] }[c.placement], 'the native shape for where it runs'] },
  fps: { ask: 'Smoothness?', values: { 30: 'Standard', 60: 'Extra smooth, twice the render time' }, auto: () => [30, 'looks smooth and renders in half the time'] },
  music: { ask: 'Music?', values: { sleek: 'Calm, premium', punchy: 'Upbeat, general', bold: 'Loud, youthful' }, hint: 'or a file name from workspace/music', free: true, auto: c => c.theme === 'dark' && c.look === '3d' ? ['sleek', 'fits a dark, premium look'] : ['punchy', 'works for most ads'] },
  pace: { ask: 'Pace?', values: { calm: '100 beats a minute', normal: '120 beats a minute', fast: '132 beats a minute' }, auto: c => c.music === 'bold' ? ['fast', 'matches bold music'] : ['normal', 'one change every half second reads well'] },
};
const PACE = { calm: 100, normal: 120, fast: 132 };
export const briefPath = dir => path.join(dir, 'brief.json');
export const readBrief = dir => fs.existsSync(briefPath(dir)) ? JSON.parse(fs.readFileSync(briefPath(dir), 'utf8')) : null;
export function blank() { return { idea: '', audience: 'auto', message: 'auto', ...Object.fromEntries(Object.keys(OPTIONS).map(k => [k, 'auto'])) }; }
export function parse(key, v) { const o = OPTIONS[key]; v = String(v ?? '').trim(); if (!v || /^(auto|a|unsure|not sure|don'?t know)$/i.test(v)) return 'auto';
  if (o.number) { const n = +v; if (!(n >= o.number[0] && n <= o.number[1])) throw new Error(`${key}: use a number from ${o.number.join(' to ')}, or auto.`); return n; }
  if (o.list) { const l = v.split(/[,\s]+/).filter(Boolean); const bad = l.find(x => !o.list.includes(x)); if (bad) throw new Error(`${key}: "${bad}" is not one of ${o.list.join(', ')}, or auto.`); return l; }
  const ks = Object.keys(o.values), hit = /^\d+$/.test(v) && !ks.includes(v) ? ks[+v - 1] : ks.find(k => k.toLowerCase() === v.toLowerCase()); if (hit) return hit; if (o.free) return v; throw new Error(`${key}: "${v}" is not one of ${ks.join(', ')}, or auto.`); }
// returns { key: { value, by, why } }; by = you | storyboard | auto
export function resolve(brief, brand, sb) { const c = { brand }, out = {}, has = sb && { look: sb.look, theme: sb.theme || (sb.scenes?.some(s => s.tone) ? 'mixed' : undefined), formats: sb.formats, fps: sb.fps, music: sb.music?.file || sb.music?.style, glass: sb.scenes?.some(s => s.finish === 'glass') ? 'some' : undefined, pace: sb.bpm ? Object.keys(PACE).find(k => PACE[k] === sb.bpm) || `${sb.bpm} bpm` : undefined };
  for (const [k, o] of Object.entries(OPTIONS)) { const mine = brief?.[k]; if (mine !== undefined && mine !== 'auto') out[k] = { value: mine, by: 'you', why: 'your choice' }; else if (has?.[k] !== undefined) out[k] = { value: has[k], by: 'storyboard', why: 'already set in the storyboard' }; else { const [value, why] = o.auto(c); out[k] = { value, by: 'auto', why }; } c[k] = out[k].value; } return out; }
// puts the person's choices into the storyboard in memory; the file is not changed
export function apply(sb, brief, brand) { if (!brief) return sb; const r = resolve(brief, brand, sb), v = k => r[k].value; sb.look = v('look'); sb.formats = v('formats'); sb.fps = +v('fps'); if (v('theme') === 'mixed') delete sb.theme; else sb.theme = v('theme');
  if (r.pace.by !== 'storyboard') sb.bpm = PACE[v('pace')]; if (r.music.by !== 'storyboard') sb.music = OPTIONS.music.values[v('music')] ? { ...sb.music, file: undefined, style: v('music') } : { ...sb.music, file: v('music') };
  if (r.glass.by !== 'storyboard') for (const s of sb.scenes) { if (v('glass') === 'none' || sb.look !== '3d') delete s.finish; else if (GLASS.includes(s.type) || (v('glass') === 'all' && ['steps', 'big3d', 'chart'].includes(s.type))) s.finish = 'glass'; }
  sb.placement ??= v('placement'); sb.targetLength = brief.length === 'auto' ? undefined : +brief.length; return sb; }
export function table(r) { return Object.entries(r).map(([k, x]) => `  ${k.padEnd(10)} ${String(x.value).padEnd(14)} ${x.by === 'auto' ? 'auto: ' + x.why : x.why}`).join('\n'); }
