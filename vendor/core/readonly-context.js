let views;
class ProviderViews {
  views = /* @__PURE__ */ new WeakMap();
  sources = /* @__PURE__ */ new WeakMap();
}
function reject() {
  throw new TypeError("BingoX: context values are read-only");
}
function contextValue(value, owner) {
  if (value === null || typeof value !== "object")
    return value;
  if (views?.get(value) === value)
    return value;
  const existing = (owner ? owner.views : views)?.get(value);
  if (existing)
    return existing;
  const array = Array.isArray(value);
  const proto = Object.getPrototypeOf(value);
  if (proto !== null && proto !== (array ? Array.prototype : Object.prototype))
    return value;
  const target = array ? [] : Object.create(proto);
  const view = new Proxy(target, {
    get(_, key, receiver) {
      return contextValue(Reflect.get(value, key, receiver), owner);
    },
    has: (_, key) => Reflect.has(value, key),
    ownKeys: () => Reflect.ownKeys(value),
    getOwnPropertyDescriptor(_, key) {
      const desc = Reflect.getOwnPropertyDescriptor(value, key);
      if (!desc)
        return;
      if (array && key === "length")
        return { ...desc, writable: true };
      const flags = { configurable: true, enumerable: desc.enumerable };
      if ("value" in desc)
        return { ...flags, value: contextValue(desc.value, owner), writable: false };
      return { ...flags, get: desc.get ? () => Reflect.get(view, key) : void 0 };
    },
    set: reject,
    deleteProperty: reject,
    defineProperty: reject,
    setPrototypeOf: reject,
    preventExtensions: reject
  });
  views ??= /* @__PURE__ */ new WeakMap();
  if (owner) {
    owner.views.set(value, view);
    owner.sources.set(view, value);
  } else
    views.set(value, view);
  views.set(view, view);
  return view;
}
function proposal(next, owner) {
  const copies = /* @__PURE__ */ new Map();
  function visit(item) {
    if (item === null || typeof item !== "object")
      return item;
    const source = owner.sources.get(item);
    if (source)
      return source;
    if (views?.get(item) === item || owner.views.has(item))
      return item;
    if (copies.has(item))
      return copies.get(item);
    const proto = Object.getPrototypeOf(item);
    const array = Array.isArray(item);
    if (proto !== null && proto !== (array ? Array.prototype : Object.prototype))
      return item;
    const draft = array ? [] : Object.create(proto);
    copies.set(item, draft);
    const fields = Object.getOwnPropertyDescriptors(item);
    let changed = false;
    for (const key of Reflect.ownKeys(fields)) {
      const desc = Reflect.get(fields, key);
      if (!("value" in desc))
        continue;
      const value = visit(desc.value);
      if (!Object.is(value, desc.value)) {
        desc.value = value;
        changed = true;
      }
    }
    if (!changed) {
      copies.set(item, item);
      return item;
    }
    Object.defineProperties(draft, fields);
    if (!Object.isExtensible(item))
      Object.preventExtensions(draft);
    return draft;
  }
  return visit(next);
}
export {
  ProviderViews,
  contextValue,
  proposal
};
