import { readFileSync } from 'node:fs';
import { full, launch } from './browser.mjs';

const browser = await launch();
let failures = 0;
try {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><body></body>');
  for (const file of ['motion.js', 'motion-fx.js']) {
    await page.addScriptTag({ content: readFileSync(new URL('../engine/' + file, import.meta.url), 'utf8') });
  }
  for (const [name, input, malformed] of [
    ['wave', { axis: 'x', phase: 67, attack: .1 }, { axis: 'z' }],
    ['bounceIn', { direction: 'left', spin: 0, squash: .1 }, { direction: 'around' }],
    ['neon', { rate: 4, state: 'off' }, { rate: 0 }],
    ['liquid', { frequency: [.05, .03], octaves: 2, drift: [0, 15], channels: 'BR' }, { channels: 'WU' }],
    ['extrude', { layers: 2, perspective: 4, shading: .1 }, { layers: 0 }],
    ['flipBoard', { direction: 'up', gap: .09, perspective: 350 }, { direction: 'spin' }],
    ['parallax', { from: [14, 10, 4], z: 45, yoyo: true }, { from: [1] }],
    ['vignette', { center: [70, 35], softness: 9, radii: [80, 70] }, { center: [1] }],
    ['scanLines', { angle: 30, thickness: .2, speed: -.4, bandHeight: 14 }, { thickness: 2 }],
    ['orbit', { start: 75, spread: 135, radius: [72, 22] }, { radius: [-1, 1] }],
    ['ring', { cap: 'butt', start: 0, clockwise: false, shape: 'ellipse' }, { cap: 'square-ish' }],
  ]) {
    const result = await page.evaluate(([name, input, malformed, rounds]) => {
      const setup = options => {
        document.body.innerHTML = '<main style="position:relative;width:320px;height:240px"><div id=t class=b style="position:absolute;left:20px;top:30px;width:120px;height:50px;font:28px sans-serif">Motion</div><div class=b style="position:absolute;left:180px;top:30px;width:90px;height:40px">Go</div></main>';
        const target = ['vignette', 'scanLines'].includes(name) ? 'main' : ['orbit', 'parallax'].includes(name) ? '.b' : '#t';
        const timeline = Motion.timeline();
        timeline[name](target, options, 0);
        return timeline;
      };
      const frame = (timeline, time) => {
        timeline.seek(time);
        const ids = [...document.querySelectorAll('filter[id]')].map(e => e.id);
        const normal = value => ids.reduce((s, id, i) => s.replaceAll(id, 'filter-id-' + i), value);
        return JSON.stringify([...document.body.querySelectorAll('*')].map(el => [
          el.localName, el.childElementCount, el.childElementCount ? '' : el.textContent,
          [...el.attributes].filter(({ name }) => name !== 'style').map(({ name, value }) => [name, normal(value)]).sort(),
          el.style ? [...el.style].map(key => [key, normal(el.style.getPropertyValue(key))]).sort() : [],
        ]));
      };
      try {
        const baseline = ['extrude'].includes(name) ? { layers: 2 } : {};
        const t = name === 'neon' ? .05 : .53;
        const defaults = setup(baseline), normal = frame(defaults, t);
        const timeline = setup(input), reference = frame(timeline, t);
        if (reference === normal) throw new Error('options do not affect the picture');
        if (/NaN|undefined|Infinity/.test(reference)) throw new Error(reference);
        const last = frame(timeline, timeline.duration());
        if (frame(timeline, t) !== reference || frame(timeline, timeline.duration()) !== last) throw new Error('seek order changes the DOM');
        const cold = setup(input);
        if (frame(cold, t) !== reference) throw new Error('cold frame differs');
        let error = '';
        try { setup({ ...input, ...malformed }); } catch (e) { error = e.message; }
        if (!error.startsWith('Motion:') || /does not know/.test(error)) throw new Error('unclear error: ' + error);
        for (let i = 0; i < rounds; i++) {
          const t = (i * 97 % 127) / 127 * cold.duration(), expected = frame(cold, t);
          frame(cold, i % 2 ? 0 : cold.duration());
          if (/NaN|undefined|Infinity/.test(expected) || frame(cold, t) !== expected) throw new Error('unstable frame ' + i);
        }
        return null;
      } catch (e) { return e.message; }
    }, [name, input, malformed, full ? 300 : 20]);
    if (result) { failures++; console.log(`FAIL ${name}: ${result}`); }
    else console.log(`pass ${name}: changed options, validation, exact shuffled and cold frames`);
  }
} finally { await browser.close(); }
process.exitCode = failures ? 1 : 0;
