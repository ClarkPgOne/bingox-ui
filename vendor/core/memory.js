import { draftContext, formSaves, formTickets } from "./draft-context.js";
import { effect, flushSync, onCleanup, scopeContext, untrack } from "./index.js";
import { provide } from "./components.js";
function receipt(save) {
  return () => save.accept?.() ?? false;
}
const scopeKey = /* @__PURE__ */ Symbol();
function parentSettings() {
  return scopeContext()?.values?.[scopeKey];
}
const memory = /* @__PURE__ */ new Map();
const inUse = /* @__PURE__ */ new Map();
function duration(value) {
  if (value === void 0)
    return 0;
  if (typeof value === "number" && Number.isFinite(value) && value > 0)
    return value;
  const match = /^(\d+(?:\.\d+)?)(ms|s|m|h|d)$/.exec(String(value));
  const units = { ms: 1, s: 1e3, m: 6e4, h: 36e5, d: 864e5 };
  if (!match || !Number(match[1]))
    throw new RangeError("BingoX: invalid remember lifetime");
  const ms = Number(match[1]) * units[match[2]];
  if (!Number.isFinite(ms))
    throw new RangeError("BingoX: invalid remember lifetime");
  return ms;
}
function identity(id, { account, version }) {
  if (account === void 0 && version === void 0)
    return id;
  if (typeof version === "number" && !Number.isFinite(version))
    throw new RangeError("BingoX: invalid draft version");
  return JSON.stringify(["scope", id, account, version]);
}
function slots(settings, name, kind) {
  const { storage, id } = settings;
  const ttl = duration(settings.ttl);
  const base = "bingox:" + JSON.stringify(kind ? [storage, id, name, kind] : [storage, id, name]);
  const instances = inUse.get(base) ?? /* @__PURE__ */ new Set();
  let index = instances.size;
  if (instances.has(index)) {
    index = 0;
    while (instances.has(index))
      index++;
  }
  const key = index ? base + ":" + index : base;
  onCleanup(() => {
    instances.delete(index);
    if (!instances.size)
      inUse.delete(base);
  });
  instances.add(index);
  inUse.set(base, instances);
  let target;
  try {
    if (storage === "local")
      target = window.localStorage;
    if (storage === "session")
      target = window.sessionStorage;
  } catch {
  }
  let observed;
  function read() {
    try {
      return target?.getItem(key);
    } catch {
      return void 0;
    }
  }
  function load() {
    try {
      let fallback = memory.get(key);
      const stored = read();
      observed = stored;
      const now = Date.now();
      const expired = (item2) => item2.expires && item2.expires <= now || ttl && (!item2.expires || item2.expires > now + ttl);
      if (fallback && stored !== void 0) {
        if (fallback.previous === void 0) {
          fallback.previous = stored;
          fallback.unverified = true;
        }
        if (fallback.previous !== stored || fallback.unverified && !fallback.cleared && expired(fallback)) {
          memory.delete(key);
          fallback = void 0;
        }
      }
      if (fallback?.cleared)
        return;
      const item = fallback ?? JSON.parse(stored ?? "null");
      if (!item || !Number.isFinite(item.expires) || typeof item.data !== "string")
        return;
      if (expired(item)) {
        memory.delete(key);
        if (stored != null)
          target?.removeItem(key);
        return;
      }
      return item.data;
    } catch {
      return;
    }
  }
  function save(data, conditional = false) {
    let unavailable = false;
    if (conditional && target) {
      if (observed === void 0)
        return;
      let stored = read();
      if (stored === void 0)
        stored = read();
      if (stored === void 0)
        unavailable = true;
      else if (stored !== observed)
        return;
    }
    const snapshot = { data, expires: ttl ? Date.now() + ttl : 0 };
    if (target && !unavailable) {
      try {
        const raw = JSON.stringify(snapshot);
        target.setItem(key, raw);
        observed = raw;
        memory.delete(key);
        return;
      } catch {
      }
    }
    memory.delete(key);
    memory.set(key, target ? { ...snapshot, previous: conditional ? observed : read() } : snapshot);
    if (memory.size > 1024)
      memory.delete(memory.keys().next().value);
  }
  function clear() {
    memory.delete(key);
    if (!target || observed == null)
      return;
    try {
      if (target.getItem(key) !== observed)
        return;
      target.removeItem(key);
      observed = null;
    } catch {
      memory.set(key, { data: "", expires: 0, previous: observed, cleared: true });
      if (memory.size > 1024)
        memory.delete(memory.keys().next().value);
    }
  }
  return { load, save, clear };
}
function snapshotValue(key, value) {
  if (key === "__proto__" || key === "prototype" || key === "constructor" || typeof value === "number" && !Number.isFinite(value))
    throw new TypeError("BingoX: invalid snapshot");
  return value;
}
function matches(value, initial) {
  if (initial === null || value === null)
    return initial === value;
  if (typeof initial !== "object")
    return typeof value === typeof initial;
  if (Array.isArray(initial))
    return Array.isArray(value) && (!initial.length || value.every((item, index) => matches(item, initial[index < initial.length ? index : 0])));
  if (typeof value !== "object" || Array.isArray(value))
    return false;
  return Object.entries(initial).every(([key, sample]) => Object.hasOwn(value, key) && matches(value[key], sample));
}
function serialize(value) {
  try {
    return JSON.stringify(value, snapshotValue);
  } catch {
    return void 0;
  }
}
function restore(cell, settings, name, validate, automatic = false) {
  const slot = slots(settings, name, automatic ? "auto" : void 0);
  const initial = untrack(() => cell.value);
  const saved = slot.load();
  if (saved !== void 0) {
    try {
      const value = JSON.parse(saved, snapshotValue);
      if (untrack(() => validate ? validate(value) : matches(value, initial)))
        cell.value = value;
    } catch {
    }
  }
  let last = untrack(() => serialize(cell.value));
  const scope = settings.scope;
  let baseline = scope && saved !== void 0 ? untrack(() => serialize(initial)) : last;
  if (scope) {
    const field = {
      read: () => serialize(cell.value),
      accept(data) {
        baseline = data;
        const now = field.read();
        if (now === data) {
          last = now;
          slot.clear();
        } else {
          if (now !== void 0) {
            last = now;
            slot.save(now, true);
          }
        }
      },
      discard() {
        if (baseline === void 0)
          return;
        last = baseline;
        slot.clear();
        if (field.read() !== baseline)
          cell.value = JSON.parse(baseline, snapshotValue);
      }
    };
    scope.fields.add(field);
    onCleanup(() => {
      scope.fields.delete(field);
      scope.pending?.cancel?.(field);
    });
  }
  function persist() {
    const data = serialize(cell.value);
    if (!scope?.resetting && data !== void 0 && data !== last) {
      last = data;
      if (scope && data === baseline)
        slot.clear();
      else
        slot.save(data);
    }
  }
  onCleanup(persist);
  if (settings.storage !== "memory")
    effect(persist);
  return cell;
}
function remember(_initial, _options) {
  throw new Error("BingoX: use let field = remember(initial) in JSX");
}
remember.cell = (cell, key, options = {}) => {
  if (typeof window === "undefined")
    return cell;
  const parent = parentSettings();
  return restore(cell, {
    id: identity(parent?.id ?? "", options),
    scope: parent?.scope,
    storage: options.storage ?? parent?.storage ?? "memory",
    ttl: options.ttl ?? parent?.ttl
  }, options.key ?? key, options.validate);
};
function useDraft(form) {
  const scope = parentSettings()?.scope;
  if (!scope) {
    if (typeof window === "undefined")
      return { beginSave: () => () => false, discard() {
      } };
    throw new Error("BingoX: useDraft requires a Remember parent");
  }
  let active = true;
  let owned;
  onCleanup(() => {
    active = false;
    owned?.cancel?.();
    form = void 0;
  });
  return {
    beginSave() {
      if (!active)
        return () => false;
      scope.pending?.cancel?.();
      const save = {};
      const values = /* @__PURE__ */ new Map();
      let snapshot;
      const current = () => !form || formTickets.get(form)?.(snapshot) !== false;
      const revoke = () => {
        if (!current())
          cancel();
      };
      const cancel = (removed) => {
        if (removed && !values.has(removed))
          return;
        if (form)
          formSaves.get(form)?.delete(revoke);
        owned = scope.pending = void 0;
        save.cancel = save.accept = void 0;
      };
      owned = scope.pending = save;
      save.cancel = cancel;
      try {
        snapshot = untrack(() => {
          for (const field of scope.fields)
            values.set(field, field.read());
          return form?.snapshot();
        });
      } catch (error) {
        save.cancel?.();
        throw error;
      }
      if (scope.pending !== save || !current()) {
        save.cancel?.();
        return receipt(save);
      }
      if (form && formTickets.has(form)) {
        let callbacks = formSaves.get(form);
        if (!callbacks)
          formSaves.set(form, callbacks = /* @__PURE__ */ new Set());
        callbacks.add(revoke);
      }
      save.accept = () => {
        cancel();
        if (!current())
          return false;
        for (const field of scope.fields) {
          const data = values.get(field);
          if (data !== void 0)
            untrack(() => field.accept(data));
        }
        form?.markSaved(snapshot);
        return true;
      };
      return receipt(save);
    },
    discard() {
      if (!active)
        return;
      scope.pending?.cancel?.();
      untrack(() => {
        if (form) {
          scope.resetting = true;
          try {
            form.reset();
          } finally {
            scope.resetting = false;
          }
        }
        for (const field of scope.fields)
          field.discard();
        if (form) {
          form.markSaved(form.snapshot());
          flushSync();
        }
      });
    }
  };
}
function scrollPosition(settings, selector) {
  const slot = slots(settings, "scroll", "scroll");
  const target = () => typeof selector === "string" ? document.querySelector(selector) : window;
  const saved = slot.load();
  let frame;
  let last;
  if (saved && window.requestAnimationFrame) {
    try {
      const coords = JSON.parse(saved);
      if (Array.isArray(coords) && coords.length === 2 && coords.every(Number.isFinite))
        frame = window.requestAnimationFrame(() => {
          frame = void 0;
          target()?.scrollTo(coords[0], coords[1]);
        });
    } catch {
    }
  }
  function capture(event) {
    const node = target();
    if (!node)
      return;
    if (typeof selector === "string" ? event.target !== node : event.target !== document && event.target !== event.currentTarget)
      return;
    if (frame !== void 0)
      window.cancelAnimationFrame(frame);
    frame = void 0;
    last = JSON.stringify("scrollX" in node ? [node.scrollX, node.scrollY] : [node.scrollLeft, node.scrollTop]);
  }
  window.addEventListener("scroll", capture, true);
  onCleanup(() => {
    if (frame !== void 0)
      window.cancelAnimationFrame(frame);
    window.removeEventListener("scroll", capture, true);
    if (last !== void 0 && last !== saved)
      slot.save(last);
  });
}
function Remember(props) {
  if (typeof window === "undefined")
    return props.children;
  const parent = parentSettings();
  return () => {
    const settings = {
      scope: { fields: /* @__PURE__ */ new Set() },
      // Append one complete JSON token per wrapper. Escaping the entire
      // parent path again at each level makes nested keys grow exponentially.
      id: (parent?.id ?? "") + identity(JSON.stringify([null, props.id]), props),
      storage: props.storage ?? parent?.storage ?? "memory",
      ttl: props.ttl ?? parent?.ttl
    };
    const include = props.include;
    const scroll = props.scroll;
    return untrack((view) => {
      provide(scopeKey, settings);
      draftContext({
        ...scopeContext(),
        remember(name, cell) {
          if (include ? include.includes(name.slice(name.lastIndexOf(":") + 1)) : settings.storage === "memory")
            restore(cell, settings, name, void 0, true);
        }
      });
      if (scroll)
        scrollPosition(settings, scroll);
      return () => view.children;
    }, props);
  };
}
export {
  Remember,
  remember,
  useDraft
};
