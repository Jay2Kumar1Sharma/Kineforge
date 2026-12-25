import { motionComponent } from './motion-lifecycle.js';

export function useVueMotion({ onMounted, onBeforeUnmount }, setup, { scope, ...options } = {}) {
  const component = motionComponent(setup, {
    ...options,
    root: () => typeof scope === 'function' ? scope() : scope && typeof scope === 'object' && 'value' in scope ? scope.value : scope,
  });
  onMounted(component.mount);
  onBeforeUnmount(component.destroy);
  return component;
}
