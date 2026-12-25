// Shared component lifecycle for the Vue, Svelte and Next helpers.
export function motionComponent(setup, { root, ignore, motion = () => globalThis.Motion } = {}) {
  if (typeof setup !== 'function') throw new Error('Motion: the component needs a setup function');
  let scope = null;
  const component = {
    get scope() { return scope; },
    mount() {
      component.destroy();
      const M = motion();
      if (!M?.scope) throw new Error('Motion: load motion.js and motion-web.js before mounting');
      const element = typeof root === 'function' ? root() : root;
      scope = M.scope(element ?? null, setup, { ignore });
      return component;
    },
    destroy() {
      const current = scope;
      scope = null;
      current?.revert();
    },
    wrap: handler => (...args) => scope?.wrap(handler)(...args),
  };
  return component;
}
