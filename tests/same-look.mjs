// Do existing videos still look the same after a change to the engine?
//   node tests/same-look.mjs <folder with the old motion.js and motion-fx.js> [brand/video | all] [moments]
// Opens every page twice, with the old and the new engine, and compares all computed styles of all elements at the same moments.
// Properties are sorted first, because Chrome lists custom ones (--name) in a different order every time.
// If something differs, the old engine is compared with itself, so that an unsteady page is not blamed on the change. Nothing is filmed.
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromeProtocol, launch } from './browser.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
process.env.KINEFORGE_HOME = join(root, 'examples');
const { build, load } = await import('../engine/build.mjs');
const [oldFolder, name = 'nimbrel/first-look', count = '40'] = process.argv.slice(2);
if (!oldFolder || !existsSync(join(oldFolder, 'motion.js'))) throw new Error('Name the folder that holds the old motion.js, for example backup_before_codex/engine.');
const examples = join(root, 'examples/projects'), all = readdirSync(examples).flatMap(b => readdirSync(join(examples, b)).filter(v => existsSync(join(examples, b, v, 'storyboard.json'))).map(v => `${b}/${v}`)).sort();
const names = name === 'all' ? all : [name]; for (const n of names) if (!all.includes(n)) throw new Error(`No example called "${n}". There are: ${all.join(', ')}`);
const work = mkdtempSync(join(tmpdir(), 'motion-look-')), types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
// served on this computer only: 3D pages load fonts and models, which browsers refuse from file:// pages
const server = createServer((q, r) => { const f = resolve(work, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(work + sep) || !existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise(done => server.listen(0, '127.0.0.1', done));
const at = `http://127.0.0.1:${server.address().port}`, engines = { old: resolve(oldFolder), new: join(root, 'engine') };
const browser = await launch(chromeProtocol ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
let made = 0, bad = 0;
async function open(example, which) {
  const tag = String(made++), dir = await build(load(example), '9x16', { visualOut: join(work, tag) });
  for (const f of ['motion.js', 'motion-fx.js']) if (existsSync(join(dir, 'lib', f)) && existsSync(join(engines[which], f))) copyFileSync(join(engines[which], f), join(dir, 'lib', f));
  const page = await browser.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.setViewport({ width: 1080, height: 1920 }); await page.goto(`${at}/${tag}/index.html`); await page.waitForFunction(() => !!window.__timelines?.main, { timeout: 120000 }); if (errors.length) throw new Error(`${example}, ${which} engine: ${errors[0]}`);
  return { close: () => page.close(), look: part => page.evaluate(({ part, base }) => { const t = window.__timelines.main; t.seek(window.AD.total * part); return [...document.querySelectorAll('#main, #main *')].map(e => { const s = getComputedStyle(e); return [`${e.localName}.${e.getAttribute('class') || e.id}`, Array.from(s).sort().map(p => `${p}: ${s.getPropertyValue(p).replaceAll(base, '')}`)]; }); }, { part, base: `${at}/${tag}` }) };
}
async function compare(example, first, second) { const found = new Map(), n = +count; let elements = 0; const a = await open(example, first), b = await open(example, second);
  for (let i = 0; i < n; i++) { const part = i / (n - 1) * .9999, x = await a.look(part), y = await b.look(part); elements = x.length; if (x.length !== y.length) { found.set('number of elements', `${x.length} became ${y.length}`); break; } x.forEach(([who, s], j) => { for (let k = 0; k < s.length; k++) if (s[k] !== y[j][1][k]) { const p = s[k].split(':')[0]; if (!found.has(p)) found.set(p, `${who} at ${(part * 100).toFixed(1)}%: ${s[k].slice(0, 110)} became ${y[j][1][k]?.slice(0, 110)}`); } }); }
  await a.close(); await b.close(); return { found, elements }; }
try { for (const example of names) { const { found, elements } = await compare(example, 'old', 'new'); if (!found.size) { console.log(`same      ${example}: ${elements} elements at ${count} moments`); continue; }
  const control = await compare(example, 'old', 'old'), real = [...found].filter(([p]) => !control.found.has(p)); if (!real.length) { console.log(`unsteady  ${example}: the old engine differs from itself in the same places`); continue; } bad++; console.log(`CHANGED   ${example}`); for (const [, v] of real.slice(0, 12)) console.log('          ' + v); } }
finally { await browser.close(); server.close(); server.closeAllConnections(); rmSync(work, { recursive: true, force: true }); }
process.exit(bad ? 1 : 0);
