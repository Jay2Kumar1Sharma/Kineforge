// Every setting a person can choose. "auto" is decided here, with a reason they can read.
// group "ask": asked every time. group "more": optional, offered once. Everything else is decided by what the video needs.
// Choices are kept in the video's brief.json. A person's choice beats the storyboard; "auto" keeps the storyboard's value if it has one.
import fs from 'node:fs'; import path from 'node:path'; import { TYPES, guess } from './types.mjs';
const GLASS = ['orbit', 'approve', 'layers', 'logo'], LEVEL = { low: 'Quieter', normal: 'Balanced', high: 'Louder' };
export const GAIN = { off: 0, low: .5, normal: 1, high: 1.6 };
export const OPTIONS = {
  type: { group: 'ask', ask: 'What is it for?', values: Object.fromEntries(Object.entries(TYPES).map(([k, t]) => [k, t.label])), auto: c => guess(c.idea) },
  length: { group: 'ask', ask: 'How long, in seconds?', number: [5, 120], hint: '10 to 30 suits a reel', auto: c => [TYPES[c.type].length, 'enough time to read this kind of video comfortably'] },
  look: { group: 'ask', ask: '2D or 3D?', values: { '2d': 'Flat design. Quick to make', '3d': 'Depth, metal and glass. Slower to make' }, auto: c => c.brand.look ? [c.brand.look, 'set in the brand kit'] : c.brand.product === 'physical' || c.type === 'launch' ? ['3d', 'suits launches and physical products'] : ['2d', 'quick to make and easy to change'] },
  language: { group: 'more', ask: 'Language of the words on screen?', values: { english: 'English', hindi: 'Hindi, in Devanagari', hinglish: 'Hindi and English mixed' }, hint: 'or type another language', free: /^[a-z][a-z -]{2,29}$/i, auto: c => /[\u0900-\u097F]/.test(c.idea || '') ? ['hindi', 'your idea is written in Hindi'] : c.brand.language ? [c.brand.language, 'set in the brand kit'] : ['english', 'the brand kit does not name another language'] },
  theme: { group: 'more', ask: 'Background?', values: { dark: 'Dark throughout', light: 'Light throughout', brand: 'Main brand colour throughout', bright: 'Bright brand colour throughout', mixed: 'Changes from scene to scene' }, auto: c => c.brand.theme ? [c.brand.theme, 'set in the brand kit'] : c.look === '3d' ? ['dark', 'metal and glass stand out most on dark'] : ['light', 'keeps flat text easiest to read'] },
  glass: { group: 'more', ask: 'Liquid glass? (3D only)', values: { none: 'None', some: 'In a few scenes', all: 'Wherever it fits' }, auto: c => c.look === '3d' ? ['some', 'it stays special when used in a few scenes'] : ['none', 'glass needs 3D'] },
  music: { group: 'more', ask: 'Music?', values: { sleek: 'Calm, premium', punchy: 'Upbeat, general', bold: 'Loud, youthful', off: 'No music, sound effects only' }, hint: 'or a file name from the music folder', free: /\.\w{2,4}$/, auto: c => c.theme === 'dark' && c.look === '3d' ? ['sleek', 'fits a dark, premium look'] : ['punchy', 'suits most videos'] },
  pace: { group: 'more', ask: 'Pace?', values: { calm: '100 beats a minute', normal: '120 beats a minute', fast: '132 beats a minute' }, auto: c => c.music === 'bold' ? ['fast', 'matches bold music'] : ['normal', 'one change every half second reads well'] },
  musicVolume: { group: 'more', ask: 'Music volume?', values: LEVEL, auto: () => ['normal', 'balanced with the effects'] },
  effects: { group: 'more', ask: 'Sound effects?', values: { off: 'None', ...LEVEL }, auto: () => ['normal', 'they mark each change on the beat'] },
  fps: { group: 'more', ask: 'Smoothness?', values: { 30: 'Standard', 60: 'Extra smooth, twice the work' }, auto: () => [30, 'looks smooth and takes half the time'] },
  device: { group: 'more', ask: 'Make the video with?', values: { gpu: 'Graphics card', cpu: 'Processor only' }, auto: () => ['gpu or cpu', 'uses the graphics card if it works, otherwise the processor'] },
};
const PACE = { calm: 100, normal: 120, fast: 132 }, TEXT = ['idea', 'audience', 'message', 'action'];
export const briefPath = dir => path.join(dir, 'brief.json');
export const readBrief = dir => fs.existsSync(briefPath(dir)) ? JSON.parse(fs.readFileSync(briefPath(dir), 'utf8')) : null;
export function blank() { return { idea: '', audience: 'auto', message: 'auto', action: 'auto', ...Object.fromEntries(Object.keys(OPTIONS).map(k => [k, 'auto'])) }; }
export const isSetting = k => k in OPTIONS || TEXT.includes(k);
const k0 = (key, v) => key === 'language' ? v.toLowerCase() : v;
export function parse(key, v) { const o = OPTIONS[key]; v = String(v ?? '').trim(); if (!v || /^(auto|a|unsure|not sure|don'?t know)$/i.test(v)) return 'auto';
  if (o.number) { const n = +v; if (!(n >= o.number[0] && n <= o.number[1])) throw new Error(`${key}: use a number from ${o.number.join(' to ')}, or auto.`); return n; }
  const ks = Object.keys(o.values), hit = /^\d+$/.test(v) && !ks.includes(v) ? ks[+v - 1] : ks.find(k => k.toLowerCase() === v.toLowerCase()); if (hit) return hit; if (o.free?.test(v)) return k0(key, v); throw new Error(`${key}: "${v}" is not one of ${ks.join(', ')}${o.free ? key === 'music' ? ', a music file' : ', another language' : ''}, or auto.`); }
// returns { key: { value, by, why } }; by = you | storyboard | auto
export function resolve(brief, brand, sb) { const c = { brand, idea: brief?.idea || sb?.title }, out = {}, m = sb?.music || {}, has = sb && { type: sb.type, look: sb.look, theme: sb.theme || (sb.scenes?.some(s => s.tone) ? 'mixed' : undefined), fps: sb.fps, music: m.file || m.style, musicVolume: m.level, effects: sb.effects, language: sb.language, glass: sb.scenes?.some(s => s.finish === 'glass') ? 'some' : undefined, pace: sb.bpm ? Object.keys(PACE).find(k => PACE[k] === sb.bpm) || `${sb.bpm} bpm` : undefined };
  for (const [k, o] of Object.entries(OPTIONS)) { const mine = brief?.[k]; if (mine !== undefined && mine !== 'auto') out[k] = { value: mine, by: 'you', why: 'your choice' }; else if (has?.[k] !== undefined) out[k] = { value: has[k], by: 'storyboard', why: 'already set in the storyboard' }; else { const [value, why] = o.auto(c); out[k] = { value, by: 'auto', why }; } c[k] = out[k].value; if (k === 'type' && !TYPES[c.type]) c.type = 'other'; } return out; }
// puts the person's choices into the storyboard in memory; the file is not changed
export function apply(sb, brief, brand) { if (!brief) return sb; const r = resolve(brief, brand, sb), v = k => r[k].value; sb.type = v('type'); sb.look = v('look'); sb.fps = +v('fps'); if (v('theme') === 'mixed') delete sb.theme; else sb.theme = v('theme');
  if (r.pace.by !== 'storyboard') sb.bpm = PACE[v('pace')]; if (r.music.by !== 'storyboard') sb.music = OPTIONS.music.values[v('music')] ? { ...sb.music, file: undefined, style: v('music') } : { ...sb.music, file: v('music') }; sb.music = { ...sb.music, level: v('musicVolume') }; sb.effects = v('effects'); if (r.language.by !== 'auto') sb.language = v('language');
  if (r.glass.by !== 'storyboard') for (const s of [...sb.scenes, ...(sb.openings || []).map(o => o.scene)]) { if (v('glass') === 'none' || sb.look !== '3d') delete s.finish; else if (GLASS.includes(s.type) || (v('glass') === 'all' && ['steps', 'big3d', 'chart'].includes(s.type))) s.finish = 'glass'; }
  sb.device = brief.device; sb.targetLength = brief.length === 'auto' || !brief.length ? undefined : +brief.length; return sb; }
export function table(r) { const row = g => Object.entries(r).filter(([k]) => OPTIONS[k].group === g).map(([k, x]) => `  ${k.replace(/[A-Z]/g, m => '-' + m.toLowerCase()).padEnd(13)} ${String(x.value).padEnd(12)} ${x.by === 'auto' ? 'auto: ' + x.why : x.why}`).join('\n'); return `${row('ask')}\n\nOptional\n${row('more')}`; }
