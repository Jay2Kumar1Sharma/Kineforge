// Fonts for any text in the video. English letters come from the brand's own font. Indian scripts come from a matching free font (Anek, OFL) unless
// the brand's font already has them. Both are given the same name with separate letter ranges, so mixed text like "₹499 में" just works, on the page and in 3D.
import fs from 'node:fs'; import path from 'node:path';
const RANGE = { devanagari: /[\u0900-\u0963\u0966-\u097F]/, bengali: /[\u0980-\u09FF]/, gurmukhi: /[\u0A00-\u0A7F]/, gujarati: /[\u0A80-\u0AFF]/, oriya: /[\u0B00-\u0B7F]/, tamil: /[\u0B80-\u0BFF]/, telugu: /[\u0C00-\u0C7F]/, kannada: /[\u0C80-\u0CFF]/, malayalam: /[\u0D00-\u0D7F]/, 'latin-ext': /[\u0100-\u02BA\u1E00-\u1EFF\u20A0-\u20AB\u20AD-\u20C0]/, cyrillic: /[\u0400-\u04FF]/, greek: /[\u0370-\u03FF]/ };
const PARTNER = { devanagari: 'anek-devanagari', bengali: 'anek-bangla', gurmukhi: 'anek-gurmukhi', gujarati: 'anek-gujarati', oriya: 'anek-odia', tamil: 'anek-tamil', telugu: 'anek-telugu', kannada: 'anek-kannada', malayalam: 'anek-malayalam', 'latin-ext': 'inter', cyrillic: 'inter', greek: 'inter' };
export const slugOf = f => f.toLowerCase().replace(/ /g, '-');
export const scriptsIn = text => Object.keys(RANGE).filter(k => RANGE[k].test(text));
export const INDIC = ['devanagari', 'bengali', 'gurmukhi', 'gujarati', 'oriya', 'tamil', 'telugu', 'kannada', 'malayalam'];
// scripts we cannot set yet, so the checker can say so instead of filming empty boxes
export const unsupported = text => (/[\u0590-\u08FF]/.test(text) ? ['Arabic, Urdu or Hebrew'] : []).concat(/[\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/.test(text) ? ['Chinese, Japanese or Korean'] : []).concat(/[\u0E00-\u0E7F]/.test(text) ? ['Thai'] : []);
export function fontCss({ brand, bdir, NM, out, text }) {
  let css = ''; const seen = new Set(), used = new Set(), extra = scriptsIn(text), dir = s => path.join(NM, '@fontsource', s, 'files'), copy = f => { if (!used.has(f)) { used.add(f); fs.copyFileSync(f, path.join(out, 'fonts', path.basename(f))); } return `url(fonts/${path.basename(f)}) format("woff2")`; };
  const ranges = s => { try { return JSON.parse(fs.readFileSync(path.join(NM, '@fontsource', s, 'unicode.json'), 'utf8')); } catch { return {}; } };
  for (const [role, fam] of Object.entries(brand.fonts)) { const w = brand.weights?.[role] || 600, slug = slugOf(fam);
    for (const q of new Set([w, 600])) { if (seen.has(slug + q)) continue; seen.add(slug + q); const own = path.join(bdir, 'assets', `${slug}-${q}.woff2`), mine = fs.existsSync(own), f = mine ? own : path.join(dir(slug), `${slug}-latin-${q}-normal.woff2`);
      if (!fs.existsSync(f)) { if (q === w) throw new Error(`Font missing: ${fam} ${w}. Run "npm i @fontsource/${slug}" or put ${slug}-${w}.woff2 in the brand's assets folder.`); continue; }
      const face = (src, r, more = '') => { css += `@font-face{font-family:"${fam}";font-weight:${q};src:${src}${r ? `;unicode-range:${r}` : ''}${more}}\n`; }, has = extra.filter(x => fs.existsSync(path.join(dir(slug), `${slug}-${x}-${q}-normal.woff2`)));
      // the partner's faces come first: a face written later wins, so the brand's own letters are always used where they exist
      for (const x of extra) if (!has.includes(x) && !(mine && x === 'latin-ext')) { const p = brand.fonts.partner && !['latin-ext', 'cyrillic', 'greek'].includes(x) ? slugOf(brand.fonts.partner) : PARTNER[x], near = [q, 700, 600, 500, 400].map(v => path.join(dir(p), `${p}-${x}-${v}-normal.woff2`)).find(fs.existsSync); if (!near) throw new Error(`This video has ${x} text. Run "npm i @fontsource/${p}" once to add a free font for it.`); face(copy(near), ranges(p)[x], INDIC.includes(x) ? ';ascent-override:105%;descent-override:35%;line-gap-override:0%' : ''); } // same middle as English letters, so words sit centred in buttons and rows
      for (const x of has) face(copy(path.join(dir(slug), `${slug}-${x}-${q}-normal.woff2`)), ranges(slug)[x]);
      face(copy(f), mine ? '' : ranges(slug).latin); } }
  return css;
}
