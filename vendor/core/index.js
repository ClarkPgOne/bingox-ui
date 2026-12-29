import {
  Dependency,
  Reaction,
  Scope,
  computed,
  createDependency,
  createRoot,
  disposeTask,
  effect,
  flush,
  isTracking,
  nextTick,
  onCleanup,
  ownerStopped,
  reportErrors,
  scopeContext,
  signal,
  untrack
} from "./shared-OBJNWXMR.js";

// packages/runtime-dom/dist/children.js
var Block = class {
  insert;
  constructor(insert) {
    this.insert = insert;
  }
};
var sameWidth = false;
var Binding = class extends Reaction {
  // A missing reader means a tracked .value access. Projected rows pass their list
  // descriptor here. They supply their own execute method and are owned by the list.
  constructor(read, input, attached = true) {
    super(attached, false);
    this.input = input;
    this.reader = read;
  }
  insert(parent, before = null) {
    const content = this.start(typeof this.reader !== "object");
    if (this.stopped)
      return;
    if (typeof content === "string")
      Node.prototype.insertBefore.call(parent, this.text = document.createTextNode(content), before);
    else
      append(parent, Array.isArray(content) && content.length >= 32 ? fragment(content) : content, before);
  }
  renderValue(value) {
    if (this.stopped)
      return;
    const text = this.text;
    if (this.head || typeof value !== "string" && typeof value !== "number" && typeof value !== "bigint")
      return this.region(value, text);
    const next = String(value);
    if (!text)
      return next;
    if (sameWidth || text.length === next.length) {
      const old = text.data;
      sameWidth = old.length === next.length;
      if (old === next)
        return;
    }
    text.data = next;
  }
  // Keep comment creation and range replacement off the scalar update path.
  region(value, text) {
    let initial;
    let start = this.head, end = this.tail;
    if (!start) {
      start = this.head = document.createComment("");
      end = this.tail = document.createComment("");
      if (text) {
        text.replaceWith(start, end);
        this.text = void 0;
      } else
        initial = fragment([start, end]);
    }
    while (start.nextSibling && start.nextSibling !== end)
      start.nextSibling.remove();
    append(end.parentNode, value, end);
    return initial;
  }
  execute() {
    const read = this.reader;
    const input = this.input;
    const value = !read ? input.value : input === void 0 ? read() : read(input);
    if (this.text || this.head)
      return this.renderValue(value);
    if (this.firstDep)
      return typeof value === "string" ? value : this.renderValue(value);
    this.input = this.reader = void 0;
    return value;
  }
};
function append(parent, child, before = null) {
  if (Array.isArray(child)) {
    for (const item of child) {
      if (ownerStopped())
        break;
      append(parent, item, before);
    }
  } else if (child == null || typeof child === "boolean")
    return;
  else if (typeof child === "function")
    new Binding(child).insert(parent, before);
  else if (child instanceof Node)
    parent.insertBefore(child, before);
  else if (child instanceof Block)
    child.insert(parent, before);
  else
    parent.insertBefore(document.createTextNode(String(child)), before);
}
function fragment(children) {
  const result = document.createDocumentFragment();
  append(result, children);
  return result;
}

// packages/runtime-dom/dist/list.js
var ProjectedRow = class extends Binding {
  constructor(value, position, spec) {
    super(spec, value, false);
    this.position = position;
    this.first = element(spec.tag, spec.attrs ?? null, []);
    this.insert(this.first);
  }
  execute() {
    return this.renderValue(this.reader.read(this.input, this.position));
  }
  update(value, index) {
    if (!Object.is(this.input, value) || this.reader.indexed && this.position >= 0 && index !== this.position) {
      this.input = value;
      this.invalidate();
    }
  }
};
var Row = class extends Scope {
  #item;
  #index;
  constructor(item, index, render) {
    super();
    this.position = index;
    this.#item = signal(item);
    this.setup(() => {
      const content = render(() => this.#item.value, () => (this.#index ??= signal(this.position)).value);
      if (content instanceof Node && content.nodeType !== 11) {
        this.first = content;
      } else {
        fragment([
          this.first = document.createComment(""),
          content,
          this.last = document.createComment("")
        ]);
      }
    });
  }
  update(value, index) {
    this.#item.value = value;
    if (this.#index)
      this.#index.value = index;
  }
};
function move(row, before, active) {
  const first = row.first;
  let current = row.last ?? first;
  while (current) {
    const next = current === first ? null : current.previousSibling;
    if (before) {
      if (current.nextSibling !== before && (!active || !Node.prototype.contains.call(current, active)))
        before.parentNode.insertBefore(current, before);
      before = current;
    } else
      current.parentNode?.removeChild(current);
    current = next;
  }
}
function stationary(next, seen) {
  const tails = [];
  const prev = [];
  for (const { position } of next) {
    if (position < 0)
      continue;
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = lo + hi >>> 1;
      if (tails[mid] < position)
        lo = mid + 1;
      else
        hi = mid;
    }
    prev[position] = tails[lo - 1];
    tails[lo] = position;
  }
  for (let i = tails.at(-1); i !== void 0; i = prev[i])
    seen[i] = 2;
}
function For(props) {
  return fragment([listBlock(props)]);
}
function listBlock(props, tag, attrs, indexed) {
  return new Block((parent, before) => {
    const read = props.children;
    const spec = tag && { tag, attrs, indexed, read };
    const tail = document.createComment("");
    const rows = /* @__PURE__ */ new Map();
    let order;
    let packed;
    let base;
    let stopped;
    function promote() {
      for (const row of packed)
        rows.set(row.key = base++, row);
      packed = void 0;
    }
    function clear(remove, errors = []) {
      if (!remove)
        stopped = true;
      for (const row of packed ?? rows.values()) {
        if (!row)
          break;
        disposeTask(row, errors);
        if (remove)
          move(row);
      }
      rows.clear();
      order = packed = void 0;
      reportErrors(errors);
    }
    onCleanup(clear);
    effect(() => {
      const items = props.each;
      const getKey = props.by;
      const keys = items.map((item) => getKey(item));
      if (stopped)
        return;
      untrack(() => {
        const length = items.length;
        const seen = new Uint8Array(packed?.length ?? rows.size);
        const fresh = !seen.length;
        const next = Array(length);
        const host = tail.parentNode;
        if (fresh) {
          base = keys[0];
          if (length && keys.every((key, i) => Number.isSafeInteger(key) && key === base + i))
            packed = next;
        } else if (packed && length !== packed.length) {
          promote();
        }
        const failures = [];
        let reordered = false, displaced = 0, previous = -1;
        try {
          for (let i = 0; i < length; i++) {
            const key = keys[i];
            let row;
            if (!packed) {
              row = order?.[i];
              if (!row || row.key !== key)
                row = rows.get(key);
            } else if (!fresh) {
              if (Number.isInteger(key))
                row = packed[key - base];
              if (!row)
                promote();
            }
            if (!row) {
              row = spec ? new ProjectedRow(items[i], i, spec) : new Row(items[i], i, read);
              if (stopped)
                return row.stop();
              if (!packed) {
                rows.set(row.key = key, row);
              }
              if (fresh) {
                next[i] = row;
                (host ?? parent).insertBefore(row.last?.parentNode ?? row.first, host ? tail : before);
                continue;
              }
              row.position = -1;
            } else {
              const position = row.position;
              if (seen[position] !== 0)
                throw new Error("BingoX: duplicate key");
              seen[position] = 1;
              if (position !== i)
                displaced++;
              reordered ||= position < previous;
              previous = position;
            }
            next[i] = row;
          }
          if (!packed)
            order = next;
          if (fresh) {
            if (!host)
              parent.insertBefore(tail, before);
            return;
          }
        } catch (error) {
          failures.push(error);
          if (fresh)
            clear(true, failures);
          for (const [key, row] of rows)
            if (row.position < 0) {
              rows.delete(key);
              disposeTask(row, failures);
            }
          reportErrors(failures);
        }
        const swap = displaced === 2 && seen.length === length && rows.size <= length;
        if (rows.size > length)
          for (const [key, row] of rows) {
            if (seen[row.position] === 0) {
              rows.delete(key);
              disposeTask(row, failures);
              move(row);
            }
          }
        const active = reordered && tail.getRootNode().activeElement;
        const focused = active && Node.prototype.contains.call(host, active) ? active : null;
        if (reordered && !swap && !focused)
          stationary(next, seen);
        let anchor = tail;
        for (let i = length; i-- && !stopped; ) {
          const row = next[i];
          const position = row.position;
          if (focused || (swap ? position !== i : reordered ? seen[position] !== 2 : position < 0))
            move(row, anchor, focused);
          row.update(items[i], i);
          row.position = i;
          anchor = row.first;
        }
        reportErrors(failures);
      });
    });
  });
}

// packages/runtime-dom/dist/index.js
var mounts = /* @__PURE__ */ new WeakMap();
function mount(view, target) {
  const host = typeof target === "string" ? document.querySelector(target) : target;
  if (!host)
    throw new Error("BingoX: missing target " + target);
  mounts.get(host)?.();
  return createRoot((dispose) => {
    const result = view();
    const node = result === host || result instanceof Node ? result : fragment([result]);
    if (ownerStopped())
      return dispose;
    mounts.set(host, dispose);
    onCleanup(() => {
      if (mounts.get(host) === dispose) {
        mounts.delete(host);
        host.replaceChildren();
      }
    });
    if (node !== host)
      host.replaceChildren(node);
    return dispose;
  });
}
var component = untrack;
function attribute(node, key, value) {
  if (key === "className")
    key = "class";
  if (key === "htmlFor")
    key = "for";
  if (key === "style" && value && typeof value === "object") {
    const style = node.style;
    style.cssText = "";
    for (const [name, v] of Object.entries(value)) {
      if (/-/.test(name))
        style.setProperty(name, String(v));
      else
        Reflect.set(style, name, v);
    }
    return;
  }
  if ((key === "value" || key === "checked" || key === "selected") && key in node) {
    return setControl(node, key, value);
  }
  if (typeof value === "boolean" && !/^(aria-|data-|contenteditable$|draggable$)/.test(key))
    value = value ? "" : null;
  if (value == null)
    node.removeAttribute(key);
  else
    node.setAttribute(key, String(value));
}
function setControl(node, key, value) {
  const next = key === "value" ? String(value ?? "") : !!value;
  if (node[key] !== next || next === "" && node.selectedIndex < 0)
    Reflect.set(node, key, next);
}
function readField(src) {
  return Array.isArray(src) ? src[0]() : src.value;
}
var FieldBinding = class extends Reaction {
  slot = 0;
  #event;
  #node;
  #key;
  #source;
  constructor(node, key, source) {
    super();
    this.#node = node;
    this.#key = key;
    this.#source = source;
    this.#event = key === "checked" || node.localName === "select" ? "change" : "input";
    this.start();
    if (!this.stopped)
      node.addEventListener(this.#event, this, true);
  }
  execute() {
    const echo = this.#echo;
    this.#echo = void 0;
    const value = readField(this.#source);
    if (!echo || value !== echo)
      setControl(this.#node, this.#key, value);
  }
  // Recheck the committed model during the flush. A later notification
  // invalidates this shortcut, including edits from another control.
  #echo;
  invalidate() {
    this.#echo = void 0;
    super.invalidate();
  }
  handleEvent() {
    const src = this.#source;
    const value = this.#node[this.#key];
    const next = typeof value === "string" && typeof untrack(readField, src) === "number" ? +value : value;
    if (Array.isArray(src))
      src[1](next);
    else {
      const pending = this.slot;
      src.value = next;
      if (!pending && this.slot && this.firstDep === src)
        this.#echo = value;
    }
  }
  stop() {
    this.#node.removeEventListener(this.#event, this, true);
    super.stop();
  }
};
function element(tag, data, children, mode) {
  const node = typeof tag !== "string" ? tag : mode === true ? document.createElementNS("http://www.w3.org/2000/svg", tag) : document.createElement(tag);
  if (children === null)
    new Binding(typeof mode === "function" ? mode : void 0, data).insert(node);
  else {
    append(node, children);
    if (data)
      bindProps(node, data);
  }
  return node;
}
function bindProps(node, props) {
  for (const [key, value] of Object.entries(props)) {
    if (/^bind:/.test(key)) {
      new FieldBinding(node, key.slice(5), value);
    } else if (/^on[A-Z]/.test(key)) {
      const event = key === "onDoubleClick" ? "dblclick" : key.slice(2).toLowerCase();
      const dispatch = (e) => {
        const handler = value();
        if (handler)
          handler.call(node, e);
      };
      node.addEventListener(event, dispatch);
      onCleanup(() => node.removeEventListener(event, dispatch));
    } else if (key === "ref") {
      untrack(value(), node);
    } else if (typeof value === "function") {
      effect(() => attribute(node, key, value()));
    } else {
      attribute(node, key, value);
    }
  }
}
function template(make) {
  let cached;
  return () => (cached ??= make()).cloneNode(true);
}

// packages/core/dist/lazy.js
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

// packages/core/dist/index.js
function derived(_read) {
  throw new Error("BingoX: compile derived()");
}
export {
  Dependency,
  For,
  component,
  computed,
  createDependency,
  createRoot,
  derived,
  effect,
  element,
  flush as flushSync,
  fragment,
  isTracking,
  lazy,
  listBlock,
  mount,
  nextTick,
  onCleanup,
  scopeContext,
  signal,
  template,
  untrack
};
