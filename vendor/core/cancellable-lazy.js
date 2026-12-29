import { component, onCleanup, signal } from "./index.js";
function cancellableLazy(load, options = {}) {
  let pending;
  let loaded;
  function start(state = signal(() => options.fallback?.()), entry) {
    const request = entry ?? { state, controller: new AbortController(), consumers: 0 };
    const controller = request.controller = new AbortController();
    state.value = () => options.fallback?.();
    pending = request;
    Promise.resolve().then(() => load(controller.signal)).then(({ default: view }) => {
      if (typeof view !== "function")
        throw new Error("BingoX: missing default component");
      if (pending !== request || request.controller !== controller)
        return;
      pending = void 0;
      state.value = loaded = (props) => component(view, props);
    }).catch((reason) => {
      if (pending !== request || request.controller !== controller)
        return;
      pending = void 0;
      state.value = options.error ? () => options.error(reason, () => request.consumers && start(state, request)) : () => "BingoX: component load failed";
    });
    return request;
  }
  return (props) => {
    if (loaded)
      return loaded(props);
    const request = pending ?? start();
    request.consumers++;
    onCleanup(() => {
      if (!request.consumers || --request.consumers || pending !== request)
        return;
      pending = void 0;
      request.controller.abort();
    });
    return () => request.state.value(props);
  };
}
export {
  cancellableLazy
};
