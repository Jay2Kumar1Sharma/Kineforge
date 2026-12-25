// Kineforge Motion in React: one small hook. MIT, like the rest of Kineforge. Guide: agent/MOTION_WEB.md, "React, Vue, Svelte, Next"
//   import React, { useRef } from 'react';
//   import { motionHooks } from './motion-react.js';
//   const { useMotion } = motionHooks(React);
//   function Card({ open }) {
//     const box = useRef(null);
//     const { wrap } = useMotion(({ $ }) => { Motion.animate('.photo', { x: open ? 200 : 0 }); }, { scope: box, deps: [open] });
//     return <div ref={box}><img className="photo" onClick={wrap(() => Motion.animate('.photo', { rotation: '+=90' }))} /></div>;
//   }
// It does not import React itself, so it works with any version from 16.8 on and with Preact. Nothing in it touches the page while a server renders.
export const motionHooks = (React, motion = () => globalThis.Motion) => {
  if (typeof React?.useRef !== 'function') throw new Error('Motion: motionHooks needs React: motionHooks(React)');
  // before the browser paints, so nothing flashes. On a server there is nothing to lay out, and React would warn
  const useNow = typeof document === 'undefined' ? React.useEffect : React.useLayoutEffect;
  // make(helpers) runs when the component appears and again when one of "deps" changes. Everything made in it is undone before that, and when the component goes
  const useMotion = (make, { scope, deps = [], ignore } = {}) => {
    const now = React.useRef(null), latest = React.useRef(make), tools = React.useRef(null);
    latest.current = make;
    useNow(() => {
      const M = motion();
      if (!M?.scope) throw new Error('Motion: load motion.js and motion-web.js before the component appears');
      const top = scope && typeof scope === 'object' && 'current' in scope ? scope.current : scope;
      const s = M.scope(top || null, helpers => latest.current(helpers), { ignore });
      now.current = s;
      return () => { s.revert(); if (now.current === s) now.current = null; };
    }, deps);
    // wrap(f): for event handlers and timers. What they make is undone with the component, and after it has gone they do nothing
    return tools.current ??= { get scope() { return now.current; }, wrap: f => (...args) => now.current?.wrap(f)(...args) };
  };
  return { useMotion };
};
