import { draftContext } from "./draft-context.js";
import { effect, onCleanup, scopeContext, untrack } from "./index.js";
import { contextValue, ProviderViews, proposal } from "./readonly-context.js";
const TRACE = /* @__PURE__ */ Symbol();
function observer() {
  return scopeContext()?.values?.[TRACE];
}
function traceContext(listener) {
  const ids = /* @__PURE__ */ new WeakMap();
  let last = 0;
  function id(key) {
    const existing = ids.get(key);
    if (existing)
      return existing;
    ids.set(key, ++last);
    return last;
  }
  let sink = listener;
  let notifying = false;
  const record = (kind, token, entry) => {
    if (!sink || notifying)
      return;
    notifying = true;
    try {
      untrack(sink, {
        kind,
        token: id(token),
        provider: entry instanceof Binding ? id(entry) : 0,
        writable: entry instanceof Binding && !!entry.update
      });
    } finally {
      notifying = false;
    }
  };
  provide(TRACE, record);
  const stop = () => {
    sink = void 0;
  };
  onCleanup(stop);
  return stop;
}
class Binding {
  read;
  views;
  update;
  constructor(read) {
    this.read = read;
  }
  grant(update) {
    this.update = (next) => {
      const value = this.views && next !== null && typeof next === "object" ? untrack(() => proposal(next, this.views)) : next;
      update(value);
    };
  }
  get value() {
    const value = this.read();
    if (this.update && value !== null && typeof value === "object")
      this.views ??= new ProviderViews();
    return contextValue(value, this.views);
  }
}
function lookup(token, fallback) {
  const key = typeof token === "object" ? token.key : token;
  const values = scopeContext()?.values;
  if (values && key in values)
    return values[key];
  return typeof token === "object" ? token.defaultValue : fallback;
}
class ContextToken {
  defaultValue;
  key = /* @__PURE__ */ Symbol();
  constructor(defaultValue) {
    this.defaultValue = defaultValue;
  }
  provide(value, update) {
    if (update !== void 0 && typeof update !== "function")
      throw new TypeError("BingoX: the context update handler must be a function");
    const entry = value instanceof Binding ? value : new Binding(() => value);
    if (update)
      entry.grant(update);
    provide(this.key, entry);
    observer()?.("provide", this, entry);
  }
  use() {
    const entry = lookup(this);
    observer()?.("consume", this, entry);
    return entry instanceof Binding ? entry.value : contextValue(entry);
  }
  useSetter() {
    const entry = lookup(this);
    const notify = observer();
    notify?.("setter", this, entry);
    if (!(entry instanceof Binding) || !entry.update)
      throw new Error("BingoX: this context is read-only. Pass an update callback to provide().");
    const update = entry.update;
    if (!notify)
      return update;
    return (next) => {
      notify("update", this, entry);
      update(next);
    };
  }
  // Compiler protocol. Capture the nearest binding during setup. A later event
  // reads that binding directly, without walking the currently active tree.
  __bingoxRead() {
    const entry = lookup(this);
    observer()?.("consume", this, entry);
    return entry instanceof Binding ? entry : { value: contextValue(entry) };
  }
  __bingoxLive(read) {
    return new Binding(read);
  }
}
function createContext(fallback) {
  return new ContextToken(fallback);
}
function provide(token, value) {
  const key = typeof token === "object" ? token.key : token;
  const parent = draftContext();
  const values = Object.create(parent?.values ?? null);
  values[key] = value;
  const frame = {
    values,
    capture,
    onError: parent?.onError,
    remember: parent?.remember
  };
  if (scopeContext(frame) !== frame)
    throw new Error("BingoX: provide needs a root or component");
}
function capture(value) {
  if (Array.isArray(value))
    return value.map((child) => this.capture(child));
  if (typeof value !== "function")
    return value;
  const frame = this;
  return function(...args) {
    const parent = scopeContext();
    try {
      scopeContext(frame);
      return frame.capture(value.apply(this, args));
    } finally {
      scopeContext(parent ?? null);
    }
  };
}
function inject(token, fallback) {
  const entry = lookup(token, fallback);
  return entry instanceof Binding ? entry.value : entry;
}
function createRef() {
  return { current: null };
}
function emit(props, ...args) {
  if (typeof props === "string")
    throw new Error("BingoX: compile emit() inside a component");
  const event = args.shift();
  if (typeof event !== "string" || !/^(?:update:)?[a-zA-Z][\w$]*$/.test(event))
    throw new TypeError("BingoX: invalid component event");
  const model = event.startsWith("update:");
  const key = model ? event.slice(7) : event;
  const name = (model ? "onUpdate" : "on") + key.charAt(0).toUpperCase() + key.slice(1);
  untrack(() => {
    const listener = props?.[name];
    if (listener != null) {
      if (typeof listener !== "function")
        throw new TypeError("BingoX: expected a listener for " + name);
      listener(...args);
    }
  });
}
const refOwners = /* @__PURE__ */ new WeakMap();
function expose(props, handle) {
  if (arguments.length < 2)
    throw new Error("BingoX: compile expose() inside a component");
  if (!props || !Object.hasOwn(props, "ref"))
    return;
  if (!handle || typeof handle !== "object")
    throw new TypeError("BingoX: expected an exposed object");
  effect(() => {
    const ref = props.ref;
    if (ref == null)
      return;
    const owner = { handle, previous: refOwners.get(ref) };
    if (owner.previous)
      owner.previous.next = owner;
    refOwners.set(ref, owner);
    onCleanup(() => {
      const { previous, next } = owner;
      if (previous)
        previous.next = next;
      if (next) {
        next.previous = previous;
        return;
      }
      if (previous)
        refOwners.set(ref, previous);
      else
        refOwners.delete(ref);
      const value = previous?.handle ?? null;
      if (typeof ref === "function")
        ref(value);
      else if (ref.current === handle)
        ref.current = value;
    });
    if (typeof ref === "function")
      untrack(ref, handle);
    else
      ref.current = handle;
  });
}
function Slot(props) {
  return () => {
    const slots = props.slots;
    const name = props.name;
    const render = slots && Object.hasOwn(slots, name) ? slots[name] : void 0;
    return render ? render(props.data) : props.children;
  };
}
export {
  Slot,
  createContext,
  createRef,
  emit,
  expose,
  inject,
  provide,
  traceContext
};
