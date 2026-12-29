import { signal, component } from './index.js';
function lazy(load, options = {}) {
  let pending;
  let loaded;
  function start(state = signal(() => options.fallback?.())) {
    state.value = () => options.fallback?.();
    pending = state;
    Promise.resolve().then(load).then(({ default: view }) => {
      if (typeof view !== "function")
        throw new Error("BingoX: missing default component");
      pending = void 0;
      state.value = loaded = (props) => component(view, props);
    }).catch((reason) => {
      pending = void 0;
      state.value = options.error ? () => options.error(reason, () => start(state)) : () => "BingoX: component load failed";
    });
    return state;
  }
  return (props) => {
    if (loaded)
      return loaded(props);
    const state = pending ?? start();
    return () => state.value(props);
  };
}
export {
  lazy
};
