import { motionComponent } from './motion-lifecycle.js';

export function useSvelteMotion(onMount, setup, { scope, ...options } = {}) {
  const component = motionComponent(setup, { ...options, root: scope });
  onMount(() => {
    component.mount();
    return component.destroy;
  });
  return component;
}
