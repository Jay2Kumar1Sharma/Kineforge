import assert from 'node:assert/strict';
import { motionNextHooks } from '../engine/motion-next.js';
import { useVueMotion } from '../engine/motion-vue.js';
import { useSvelteMotion } from '../engine/motion-svelte.js';

const root = {}, events = [];
const M = { scope(el, setup) {
  assert.equal(el, root);
  setup({ el });
  return { revert() { events.push('revert'); }, wrap: handler => (...args) => handler(...args) };
} };
const setup = ({ el }) => { assert.equal(el, root); events.push('mount'); };
const use = handle => handle.wrap(x => x * 2);
const flush = () => new Promise(resolve => setImmediate(resolve));

{
  let start, stop;
  const vue = useVueMotion({ onMounted: fn => start = fn, onBeforeUnmount: fn => stop = fn }, setup, { scope: { value: root }, motion: () => M });
  const call = use(vue);
  assert.equal(call(2), undefined);
  start();
  assert.equal(call(2), 4);
  vue.mount();
  stop();
  stop();
  assert.equal(call(2), undefined);
  assert.deepEqual(events.splice(0), ['mount', 'revert', 'mount', 'revert']);
}
{
  let start;
  const svelte = useSvelteMotion(fn => start = fn, setup, { scope: () => root, motion: () => M });
  const stop = start();
  assert.equal(use(svelte)(3), 6);
  stop();
  assert.equal(use(svelte)(3), undefined);
  assert.deepEqual(events.splice(0), ['mount', 'revert']);
}
{
  let start, pending;
  const React = { useRef: current => ({ current }), useEffect: fn => start = fn };
  const { useMotion } = motionNextHooks(React, () => new Promise(resolve => pending = resolve));
  const handle = useMotion(setup, { scope: { current: root } });
  const stale = start();
  await flush();
  stale();
  pending(M);
  await flush();
  assert.deepEqual(events, []);
  const stop = start();
  await flush();
  pending(M);
  await flush();
  assert.equal(use(handle)(4), 8);
  stop();
  assert.equal(use(handle)(4), undefined);
  assert.deepEqual(events.splice(0), ['mount', 'revert']);
}
console.log('pass Vue mount, remount and unmount');
console.log('pass Svelte mount and destroy');
console.log('pass Next asynchronous mount, cleanup and stale loader');
