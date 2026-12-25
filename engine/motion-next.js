'use client';

import { motionComponent } from './motion-lifecycle.js';

const defaultLoad = async () => {
  if (!globalThis.Motion?.web) {
    await import('./motion.js');
    await import('./motion-web.js');
  }
  return globalThis.Motion;
};

export function motionNextHooks(React, load = defaultLoad) {
  return {
    useMotion(setup, { scope, deps = [], ignore, onError } = {}) {
      const current = React.useRef(null), latest = React.useRef(setup), tools = React.useRef(null);
      latest.current = setup;
      React.useEffect(() => {
        let active = true, component;
        Promise.resolve().then(() => active ? load() : null).then(M => {
          if (!active) return;
          component = motionComponent(helpers => latest.current(helpers), {
            root: () => typeof scope === 'function' ? scope() : scope && typeof scope === 'object' && 'current' in scope ? scope.current : scope, ignore, motion: () => M,
          });
          current.current = component.mount();
        }).catch(error => {
          if (!active) return;
          if (onError) onError(error);
          else queueMicrotask(() => { throw error; });
        });
        return () => {
          active = false;
          component?.destroy();
          if (current.current === component) current.current = null;
        };
      }, deps);
      return tools.current ??= {
        get scope() { return current.current?.scope ?? null; },
        wrap: handler => (...args) => current.current?.wrap(handler)(...args),
      };
    },
  };
}
