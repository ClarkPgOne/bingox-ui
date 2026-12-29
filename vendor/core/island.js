import { claimPreedits } from "./preedit.js";
const islands = /* @__PURE__ */ new WeakSet();
const synthetic = /* @__PURE__ */ new WeakSet();
const phases = ["compositionstart", "compositionend", "input", "focus"];
const interactions = [...phases, "click", "change"];
function action(target) {
  if (target.closest("a, area, label, input, select, textarea, summary, audio[controls], video[controls], [contenteditable]"))
    return false;
  const button = target.closest("button");
  return !button || !button.disabled && (!button.form || button.type === "button") && !button.hasAttribute("popovertarget") && !button.hasAttribute("commandfor");
}
function record(host, activate, replay) {
  const fields = /* @__PURE__ */ new WeakMap();
  const events = replay ? interactions : phases;
  const queue = [];
  function capture(event) {
    const target = event.target;
    if (!(target instanceof Element) || event.defaultPrevented || synthetic.has(event))
      return;
    for (const node of event.composedPath()) {
      if (node === host)
        break;
      if (node instanceof Element && islands.has(node))
        return;
    }
    const { type, bubbles, cancelable, composed } = event;
    if (type === "compositionstart") {
      fields.set(target, "explicit");
      return;
    }
    if (type === "focus") {
      if (fields.has(target))
        fields.set(target, "abandoned");
      return;
    }
    if (type === "compositionend") {
      fields.delete(target);
      return;
    }
    if (type === "input") {
      if (fields.get(target) === "abandoned")
        fields.delete(target);
      if (event.isComposing) {
        if (!fields.has(target))
          fields.set(target, "implicit");
        return;
      }
      if (fields.get(target) === "implicit")
        fields.delete(target);
    }
    if (!replay || fields.has(target))
      return;
    const init = { bubbles, cancelable, composed };
    let dispatch;
    if (type === "click") {
      if (!action(target))
        return;
      const { button, detail, ctrlKey, altKey, shiftKey, metaKey, clientX, clientY } = event;
      const click = {
        ...init,
        button,
        detail,
        ctrlKey,
        altKey,
        shiftKey,
        metaKey,
        clientX,
        clientY
      };
      dispatch = () => {
        if (!action(target))
          return;
        const copy = new MouseEvent(type, click);
        synthetic.add(copy);
        target.dispatchEvent(copy);
      };
      event.preventDefault();
    } else {
      if (!target.matches("input, textarea, select") || target.matches("input[type=password], input[type=file]"))
        return;
      dispatch = () => {
        if (target.matches("input[type=password], input[type=file]"))
          return;
        const copy = new Event(type, init);
        synthetic.add(copy);
        target.dispatchEvent(copy);
      };
    }
    event.stopImmediatePropagation();
    if (queue.length === 64)
      queue.shift();
    queue.push(() => {
      if (host.contains(target) && !target.matches(":disabled") && !fields.has(target))
        dispatch();
    });
    activate();
  }
  for (const type of events)
    host.addEventListener(type, capture, true);
  return () => {
    for (const type of events)
      host.removeEventListener(type, capture, true);
    return { queue, fields };
  };
}
function activateWhenVisible(host, load, options) {
  let target = host;
  let loader = load;
  let observer;
  let unmount;
  let takeEvents;
  let resolve;
  let reject;
  const ready = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  const activation = ready.then(() => {
  });
  activation.catch(() => {
  });
  function disconnect() {
    loader = void 0;
    observer?.disconnect();
    observer = void 0;
  }
  async function start(fetchModule) {
    try {
      const { default: mount } = await fetchModule();
      if (!target)
        return;
      const { queue, fields } = takeEvents();
      takeEvents = void 0;
      const host2 = target;
      const stop = claimPreedits(fields, () => mount(host2));
      if (typeof stop !== "function")
        throw new TypeError("BingoX: island mount must return a disposer");
      if (!target)
        stop();
      else {
        unmount = stop;
        for (const replay of queue) {
          if (!unmount)
            return;
          replay();
        }
        resolve("active");
      }
    } catch (error) {
      takeEvents?.();
      takeEvents = void 0;
      if (target)
        islands.delete(target);
      target = void 0;
      const stop = unmount;
      unmount = void 0;
      try {
        stop?.();
      } catch (cleanup) {
        reject(new AggregateError([error, cleanup], "BingoX: island activation and cleanup failed"));
        return;
      }
      reject(error);
    }
  }
  function activate() {
    if (loader) {
      const fetchModule = loader;
      disconnect();
      void start(fetchModule);
    }
    return activation;
  }
  function dispose() {
    disconnect();
    takeEvents?.();
    takeEvents = void 0;
    if (target)
      islands.delete(target);
    target = void 0;
    resolve("disposed");
    const stop = unmount;
    unmount = void 0;
    stop?.();
  }
  islands.add(host);
  try {
    takeEvents = record(host, activate, !!options?.replay);
    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.target === target && entry.isIntersecting))
          void activate();
      });
      observer.observe(host);
    } else
      void activate();
  } catch (error) {
    dispose();
    throw error;
  }
  return { activate, dispose, ready };
}
export {
  activateWhenVisible
};
