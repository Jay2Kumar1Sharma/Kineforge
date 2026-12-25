import { readFileSync } from 'node:fs';
import { full, launch } from './browser.mjs';

const [before, after = 'engine/motion.js'] = process.argv.slice(2);
if (!full || !before) throw new Error('Run FULL=1 node tests/motion-speed.mjs <before-motion.js> [after-motion.js] on the verification machine.');
const browser = await launch();
async function measure(file) {
  const page = await browser.newPage();
  try {
    await page.setContent('<!doctype html>' + '<i></i>'.repeat(600));
    await page.addScriptTag({ content: readFileSync(file, 'utf8') });
    return await page.evaluate(() => {
      const timeline = Motion.timeline()
        .fromTo('i', { x: 0, opacity: 0 }, { x: 240, opacity: 1, stagger: .002, duration: 2 }, 0)
        .to('i', { y: 120, rotation: 40, width: '10em', stagger: .002, duration: 2 }, 1);
      const sample = count => {
        const begin = performance.now();
        for (let i = 0; i < count; i++) timeline.seek((i * 751 % count) * 4.2 / count);
        return performance.now() - begin;
      };
      sample(60);
      return sample(900);
    });
  } finally { await page.close(); }
}
try {
  const A = [], B = [];
  for (let i = 0; i < 5; i++) {
    if (i % 2) { B.push(await measure(after)); A.push(await measure(before)); }
    else { A.push(await measure(before)); B.push(await measure(after)); }
  }
  const middle = samples => samples.sort((a, b) => a - b)[2];
  const a = middle(A), b = middle(B);
  console.log(`Before ${a.toFixed(1)} ms. After ${b.toFixed(1)} ms.`);
  if (b > a * 1.05) throw new Error('The median frame workload is more than 5% slower.');
} finally { await browser.close(); }
