// The rules from agent/PLAYBOOK.md, checked by code. STOP blocks a final render; WARN is advice.
import fs from 'node:fs'; import path from 'node:path'; import { FF, FP, run } from './build.mjs';
const strip = s => String(s).replace(/\*/g, '');
export function textOf(s) { return [...(s.lines || []), s.sub, s.lead, s.message, s.reply, s.tagline, s.cta, s.callout, ...(s.items || []), ...['left', 'right'].flatMap(k => s[k] ? [s[k].label, s[k].value, ...(s[k].items || [])] : []), ...(s.card ? [s.card.title, s.card.button, ...s.card.rows.flat()] : [])].filter(Boolean).map(strip); }
export function review(p) {
  const { sb, brand, dir, bdir, total, B } = p, blocks = [], warns = [], S = sb.scenes, stop = m => blocks.push(m), warn = m => warns.push(m), first = S[0], last = S.at(-1);
  if (JSON.stringify([sb, brand]).includes('TODO')) stop('A "TODO" is still in the storyboard or brand kit.');
  if (!fs.existsSync(path.join(bdir, brand.logo))) stop(`Logo missing: brands/${sb.brand}/${brand.logo}`);
  const rf = path.join(dir, 'research.md'), rt = fs.existsSync(rf) ? fs.readFileSync(rf, 'utf8') : ''; if (!brand.demo && !/https?:\/\/|Source:/i.test(rt)) stop('No saved research. Write research.md in the ad folder with a source for each fact before rendering.');
  if (sb.targetLength && Math.abs(total - sb.targetLength) > Math.max(1.5, sb.targetLength * .08)) warn(`The film is ${total} s; you asked for ${sb.targetLength} s. Change the beats, or run "revise".`);
  const ids = S.map(s => s.id); if (new Set(ids).size < ids.length) stop('Two scenes share an id.');
  for (const s of S) { if (s.type === 'shot' && (!s.image || ![dir, bdir].some(d => fs.existsSync(path.join(d, s.image))))) stop(`Scene "${s.id}": screenshot missing.`);
    const head = strip((s.lines || []).join(' ')), n = head.split(/\s+/).filter(Boolean).length, needed = .5 + .3 * n; if (n && s.d < needed) warn(`Scene "${s.id}": ${n} words need ${needed.toFixed(1)} s to read, it has ${s.d} s.`);
    if ((s.lines || []).some(l => strip(l).length > 22)) warn(`Scene "${s.id}": a headline line is over 22 characters, so the type will shrink.`);
    if (s.type === 'approve' && s.beats < 5 || s.type === 'counter' && s.beats < 4 || s.type === 'steps' && s.beats < s.items.length * .6 + 3) warn(`Scene "${s.id}": too few beats for its animation.`);
    for (const w of brand.bannedWords || []) if (textOf(s).join(' ').toLowerCase().includes(w.toLowerCase())) stop(`Scene "${s.id}" uses the banned word "${w}".`); }
  for (const c of sb.claims || []) if (!c.source) stop(`Claim without a source: "${c.text}"`);
  const nums = S.flatMap(s => textOf(s).concat(s.to ? [String(s.to)] : [])).join(' | ').match(/\b\d[\d,.]*\s?(%|x|min|minutes|hours|days)?/g) || []; if (nums.length && !(sb.claims || []).length) stop('Numbers appear in the ad, but "claims" is empty. List each claim with its source.');
  if (first.type === 'logo') warn('Opens on a logo. The research says show the product working first.'); if (last.type !== 'logo') warn('Does not end on the logo and call to action.');
  if (total > 15 && total < 45 && !['any', 'website'].includes(sb.placement) && !sb.targetLength) warn(`${total} s is in the weak middle. Use 15 s or less for paid social, or 45-90 s for a launch film.`);
  return { blocks, warns, print() { for (const b of blocks) console.log('STOP ', b); for (const w of warns) console.log('WARN ', w); if (!blocks.length && !warns.length) console.log('Storyboard check: all good.'); },
    video(f, want) { const d = +run(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout, e = run(FF, ['-i', f, '-vf', 'blackdetect=d=0.15', '-af', 'ebur128', '-f', 'null', '-']).stderr, I = +e.match(/I:\s+(-?[\d.]+) LUFS\s*\n(?![\s\S]*I:\s)/)?.[1]; if (Math.abs(d - want) > .15) console.log(`WARN  Video is ${d} s, expected ${want} s.`); if (/black_start/.test(e)) console.log('WARN  The video has a black stretch.'); if (I < -16 || I > -12) console.log(`WARN  Loudness is ${I} LUFS, aim for about -14.`); console.log(`Video check: ${d.toFixed(1)} s, ${I} LUFS.`); } };
}
