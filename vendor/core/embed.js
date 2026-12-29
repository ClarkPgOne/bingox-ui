import { component, createDependency, isTracking, mount, onCleanup } from "./index.js";
function liveProps(initial) {
  let current = { ...initial };
  const shape = createDependency();
  const fields = /* @__PURE__ */ new Map();
  function observe(key) {
    if (!isTracking() || !current)
      return;
    let dep = fields.get(key);
    if (!dep)
      fields.set(key, dep = createDependency());
    dep.track();
  }
  const props = new Proxy({}, {
    get(target, key) {
      observe(key);
      return Reflect.get(current ?? target, key);
    },
    has(target, key) {
      observe(key);
      return key in (current ?? target);
    },
    ownKeys(target) {
      shape.track();
      return Reflect.ownKeys(current ?? target);
    },
    getOwnPropertyDescriptor(target, key) {
      observe(key);
      return Reflect.getOwnPropertyDescriptor(current ?? target, key);
    },
    set: () => false,
    defineProperty: () => false,
    deleteProperty: () => false,
    preventExtensions: () => false,
    setPrototypeOf: () => false
  });
  function update(next) {
    if (!current)
      return;
    const previous = current;
    current = { ...next };
    if (!shape.empty) {
      const before = Reflect.ownKeys(previous);
      const after = Reflect.ownKeys(current);
      if (before.length !== after.length || before.some((key, i) => key !== after[i]))
        shape.notify();
    }
    for (const [key, dep] of fields) {
      if (dep.empty)
        fields.delete(key);
      else if (Object.hasOwn(previous, key) !== Object.hasOwn(current, key) || !Object.is(Reflect.get(previous, key), Reflect.get(current, key)))
        dep.notify();
    }
  }
  function release() {
    current = void 0;
    fields.clear();
  }
  return { props, update, release };
}
function embed(view, target, initial) {
  const { props, update, release } = liveProps(initial);
  const dispose = mount(() => {
    onCleanup(release);
    return component(view, props);
  }, target);
  return { update, dispose };
}
export {
  embed
};
