import { computed as coreComputed, signal as coreSignal, isTracking, onCleanup, untrack } from "./index.js";
let sink;
let collecting;
function trace(setup, emit) {
  const previous = sink;
  sink = emit;
  try {
    return setup();
  } finally {
    sink = previous;
  }
}
function capture() {
  if (!sink)
    return;
  const cell = { emit: sink };
  onCleanup(() => {
    cell.emit = void 0;
    cell.last = void 0;
  });
  return cell;
}
function input(name, emit) {
  if (collecting?.emit === emit && isTracking())
    collecting.inputs.add(name);
}
function display(value) {
  if (typeof value === "function")
    return "[function]";
  if (value !== null && typeof value === "object")
    return "[object]";
  return Object.is(value, -0) ? "-0" : String(value);
}
function captureStore() {
  const cell = capture();
  if (!cell)
    return;
  return {
    read(name) {
      if (cell.emit)
        input(name, cell.emit);
    },
    write(name, previous, next) {
      if (cell.emit)
        untrack(cell.emit, {
          kind: "state",
          name,
          before: display(previous),
          after: display(next),
          inputs: []
        });
    }
  };
}
function identity(value) {
  return typeof value === "function" || value !== null && typeof value === "object" ? new WeakRef(value) : value;
}
function same(previous, next) {
  return previous instanceof WeakRef ? next !== void 0 && previous.deref() === next : Object.is(previous, next);
}
function signal(initial, name, field) {
  const source = coreSignal(initial, field);
  if (name === void 0)
    return source;
  const cell = capture();
  if (!cell)
    return source;
  return {
    get value() {
      if (cell.emit)
        input(name, cell.emit);
      return source.value;
    },
    set value(next) {
      const previous = untrack(() => source.value);
      if (Object.is(previous, next))
        return;
      source.value = next;
      if (cell.emit)
        untrack(cell.emit, {
          kind: "state",
          name,
          before: display(previous),
          after: display(next),
          inputs: []
        });
    }
  };
}
function computed(read, name) {
  const cell = capture();
  if (!cell)
    return coreComputed(read);
  const source = coreComputed(() => {
    if (!cell.emit)
      return read();
    const outer = collecting;
    const inputs = /* @__PURE__ */ new Set();
    collecting = { emit: cell.emit, inputs };
    let next;
    try {
      next = read();
    } finally {
      collecting = outer;
    }
    const previous = cell.last;
    if (cell.emit && (!previous || !same(previous.identity, next))) {
      const after = display(next);
      cell.last = { text: after, identity: identity(next) };
      if (previous)
        untrack(cell.emit, {
          kind: "computed",
          name,
          before: previous.text,
          after,
          inputs: [...inputs]
        });
    }
    return next;
  });
  return {
    get value() {
      if (cell.emit)
        input(name, cell.emit);
      return source.value;
    }
  };
}
export {
  captureStore,
  computed,
  signal,
  trace
};
