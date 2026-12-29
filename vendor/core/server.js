import { createRoot, For, scopeContext, untrack } from "./index.js";
import { listStart, listEnd, rowStart, rowEnd, rowKey } from "./row-key.js";
import { reportRenderError } from "./error-context.js";
import { signal, computed } from "./index.js";
let keyed = false;
class PendingBody {
  resolve;
  constructor(resolve) {
    this.resolve = resolve;
  }
}
function output(body, selection) {
  if (body instanceof PendingBody)
    throw new TypeError("BingoX: renderToString is synchronous. Use renderToStringAsync or renderToStream");
  return typeof body === "string" ? body : body(selection);
}
function join(parts) {
  if (parts.some((part) => part instanceof PendingBody))
    return new PendingBody(async (request) => {
      const result = [];
      for (const part of parts) {
        request.signal?.throwIfAborted();
        result.push(part instanceof PendingBody ? await part.resolve(request) : part);
      }
      return concatenate(result);
    });
  return concatenate(parts);
}
function concatenate(parts) {
  if (parts.every((part) => typeof part === "string"))
    return parts.join("");
  return (selection) => {
    let result = "";
    for (const part of parts)
      result += output(part, selection);
    return result;
  };
}
const markup = /* @__PURE__ */ new WeakMap();
function html(value) {
  const token = {};
  markup.set(token, value);
  return token;
}
const entities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
function escape(value) {
  return value.replace(/[&<>"']/g, (ch) => entities[ch]);
}
function scalar(value) {
  if (typeof value === "string" || typeof value === "number" || typeof value === "bigint" || typeof value === "boolean")
    return String(value);
  if (value instanceof Promise)
    value.catch(() => {
    });
  throw new TypeError("BingoX: server rendering requires synchronous, primitive values or JSX");
}
function render(child) {
  if (child == null || typeof child === "boolean")
    return "";
  if (typeof child === "function")
    return render(child());
  if (Array.isArray(child)) {
    let result = "";
    let deferred;
    for (const item of child) {
      const part = render(item);
      if (typeof part === "string")
        result += part;
      else {
        deferred ??= [];
        deferred.push(result, part);
        result = "";
      }
    }
    return deferred ? join([...deferred, result]) : result;
  }
  if (child instanceof DeferredSection) {
    return new PendingBody(async (request) => {
      const view = await waitFor(request.signal, () => child.resolve(request.signal));
      return renderSection(view, request);
    });
  }
  if (typeof child === "object" && markup.has(child))
    return markup.get(child);
  return escape(scalar(child));
}
function snapshot(view, includeKeys) {
  const previous = keyed;
  keyed = includeKeys;
  try {
    return render(view());
  } finally {
    keyed = previous;
  }
}
function renderToString(view, options) {
  const task = createRoot((release) => {
    try {
      return { release, html: output(snapshot(view, options?.keyed === true)) };
    } catch (error) {
      return { release, error };
    }
  }, true);
  try {
    if ("error" in task) {
      reportRenderError(options?.onError, { phase: "server", kind: "render", error: task.error });
      throw task.error;
    }
    return task.html;
  } finally {
    try {
      task.release();
    } catch (error) {
      if (!("error" in task)) {
        reportRenderError(options?.onError, { phase: "server", kind: "cleanup", error });
        throw error;
      }
    }
  }
}
async function renderSection(view, request) {
  request.signal?.throwIfAborted();
  const task = createRoot((release) => {
    try {
      return { release, body: snapshot(view, request.keyed) };
    } catch (error) {
      return { release, error };
    }
  }, true);
  let completed = false;
  let reported = false;
  const report = (kind, error) => {
    if (reported)
      return;
    reported = true;
    reportRenderError(request.onError, { phase: "server", kind, error });
  };
  try {
    if ("error" in task) {
      report("render", task.error);
      throw task.error;
    }
    request.signal?.throwIfAborted();
    const result = task.body instanceof PendingBody ? await task.body.resolve(request) : task.body;
    request.signal?.throwIfAborted();
    completed = true;
    return result;
  } catch (error) {
    report("render", error);
    throw error;
  } finally {
    try {
      task.release();
    } catch (error) {
      if (completed) {
        report("cleanup", error);
        throw error;
      }
    }
  }
}
async function renderToStringAsync(view, options) {
  const request = {
    keyed: options?.keyed === true,
    signal: options?.signal,
    onError: options?.onError
  };
  const body = await renderSection(view, request);
  request.signal?.throwIfAborted();
  try {
    return output(body);
  } catch (error) {
    reportRenderError(options?.onError, { phase: "server", kind: "render", error });
    throw error;
  }
}
class DeferredSection {
  resolve;
  constructor(resolve) {
    this.resolve = resolve;
  }
}
function asyncComponent(load, view) {
  return (props) => defer((signal2) => load(props, signal2), (data) => view(data, props));
}
function defer(load, view) {
  const frame = scopeContext();
  return new DeferredSection(async (signal2) => {
    const data = await load(signal2);
    return () => {
      if (frame)
        scopeContext(frame);
      return view(data);
    };
  });
}
function waitFor(signal2, start) {
  if (!signal2)
    return start();
  signal2.throwIfAborted();
  let cancel;
  return new Promise((resolve, reject) => {
    cancel = () => reject(signal2.reason);
    signal2.addEventListener("abort", cancel, { once: true });
    Promise.resolve(start()).then(resolve, reject);
  }).finally(() => signal2.removeEventListener("abort", cancel));
}
async function* renderToStream(views, signal2, options) {
  signal2?.throwIfAborted();
  const source = Symbol.asyncIterator in views ? views[Symbol.asyncIterator]() : views[Symbol.iterator]();
  let done = false;
  let failed = false;
  try {
    while (true) {
      let reported = false;
      const onError = options?.onError ? (context) => {
        reported = true;
        reportRenderError(options.onError, context);
      } : void 0;
      try {
        const step = await waitFor(signal2, () => source.next());
        signal2?.throwIfAborted();
        if (step.done) {
          done = true;
          return;
        }
        const section = step.value;
        const view = typeof section === "function" ? section : await waitFor(signal2, () => section instanceof DeferredSection ? section.resolve(signal2) : section);
        signal2?.throwIfAborted();
        if (typeof view !== "function")
          throw new TypeError("BingoX: a stream section must resolve to a synchronous view");
        const chunk = await renderToStringAsync(view, {
          keyed: options?.keyed,
          signal: signal2,
          onError
        });
        signal2?.throwIfAborted();
        yield chunk;
      } catch (error) {
        if (!reported)
          reportRenderError(options?.onError, { phase: "server", kind: "render", error });
        throw error;
      }
    }
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    if (!done) {
      if (signal2?.aborted)
        void Promise.resolve().then(() => source.return?.()).catch(() => {
        });
      else {
        try {
          await waitFor(signal2, () => source.return?.());
        } catch (error) {
          if (!failed)
            throw error;
        }
      }
    }
  }
}
async function pipeToWritable(source, destination, options = {}) {
  const writer = destination.getWriter();
  const iterator = source[Symbol.asyncIterator]();
  let completed = false;
  let index = 0;
  const emit = (event) => {
    try {
      options.onEvent?.(event);
    } catch {
    }
  };
  try {
    while (true) {
      const step = await waitFor(options.signal, () => iterator.next());
      options.signal?.throwIfAborted();
      if (step.done)
        break;
      const chunk = step.value;
      await waitFor(options.signal, () => writer.ready);
      options.signal?.throwIfAborted();
      await waitFor(options.signal, () => writer.write(chunk));
      emit({ type: "write", index: index++, length: chunk.length });
    }
    options.signal?.throwIfAborted();
    if (options.close !== false)
      await writer.close();
    if (options.close !== false)
      emit({ type: "close" });
    completed = true;
  } catch (error) {
    emit({ type: "abort", error });
    if (!completed) {
      void Promise.resolve(iterator.return?.()).catch(() => {
      });
      void writer.abort(error).catch(() => {
      });
    }
    throw error;
  } finally {
    writer.releaseLock();
  }
}
function fragment(children) {
  return html(render(children));
}
function component(view, props) {
  return view === For ? listBlock(props) : untrack(view, props);
}
function listBlock(props, tag, attrs = null, _indexed = false) {
  const { children, each, by } = props;
  const keys = /* @__PURE__ */ new Set();
  const markers = keyed ? [] : void 0;
  for (const item of each) {
    const key = by(item);
    if (keys.has(key))
      throw new Error("BingoX: duplicate key in <For>");
    keys.add(key);
    markers?.push(rowKey(key));
  }
  const result = [];
  if (markers)
    result.push("<!--" + listStart + "-->");
  for (let i = 0; i < each.length; i++) {
    const item = each[i];
    const row = tag === void 0 ? children(() => item, () => i) : element(tag, attrs, [children(item, i)]);
    if (markers)
      result.push("<!--" + rowStart + markers[i] + "-->");
    result.push(render(row));
    if (markers)
      result.push("<!--" + rowEnd + "-->");
  }
  if (markers)
    result.push("<!--" + listEnd + "-->");
  return html(join(result));
}
const unsupported = /^(script|style|iframe|object|embed|noscript|noembed|noframes|plaintext|xmp|template|svg|math|base|frameset|frame)$/i;
const voidTag = /^(area|br|col|hr|img|input|link|meta|param|source|track|wbr)$/i;
function styleText(style) {
  if ("then" in style)
    throw new TypeError("BingoX: expected synchronous styles");
  const declarations = [];
  for (const [name, value] of Object.entries(style)) {
    if (value == null)
      continue;
    if (!/^[a-zA-Z_-][\w-]*$/.test(name))
      throw new Error("BingoX: invalid CSS property name");
    const property = name.startsWith("--") ? name : name.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
    declarations.push(property + ":" + scalar(value));
  }
  return declarations.join(";");
}
function element(tag, data, children, svg = false) {
  if (svg || typeof tag !== "string" || !/^[a-z][a-z0-9-]*$/i.test(tag) || unsupported.test(tag))
    throw new Error("BingoX: unsupported or unsafe server tag: " + tag);
  const name = tag.toLowerCase();
  const props = children === null ? null : data;
  let content = render(children === null ? data?.value : children);
  let start = "<" + tag;
  let choice;
  let optionValue;
  let selected = false;
  let multiple = false;
  const keys = Object.keys(props ?? {});
  const typeKey = name === "input" ? keys.find((key) => /^type$/i.test(key)) : void 0;
  let type = typeKey && props[typeKey];
  if (typeof type === "function")
    type = type();
  const password = typeof type === "string" && type.toLowerCase() === "password";
  for (const raw of keys) {
    if (!/^[a-z_:][\w:.-]*$/i.test(raw) || /^srcdoc$/i.test(raw))
      throw new Error("BingoX: unsafe server attribute: " + raw);
    if (/^(on|ref$)/i.test(raw))
      continue;
    let key = raw === "className" ? "class" : raw === "htmlFor" ? "for" : raw;
    if (password && /^(value|bind:value|bind:committed)$/i.test(key))
      continue;
    let value = raw === typeKey ? type : props[raw];
    if (key === "bind:value" || key === "bind:checked" || key === "bind:committed" || key === "bind:values") {
      value = Array.isArray(value) ? value[0]() : value.value;
      if (key === "bind:values") {
        if (name !== "select" || !Array.isArray(value) || value.some((v) => typeof v !== "string"))
          throw new TypeError("BingoX: bind:values expects an array of strings on a multiple select");
        choice = new Set(value.map(escape));
        continue;
      }
      if (key === "bind:committed" && typeof value !== "string")
        throw new TypeError("BingoX: bind:committed expects a string");
      key = key === "bind:committed" ? "value" : key.slice(5);
    } else if (raw !== typeKey && typeof value === "function")
      value = value();
    if (value == null)
      continue;
    if (key === "style" && typeof value === "object" && value)
      value = styleText(value);
    const text = scalar(value);
    if (key === "value" && name === "select") {
      choice = escape(text);
      continue;
    }
    if (name === "select" && key === "multiple")
      multiple = value !== false;
    if (name === "option" && key === "value")
      optionValue = escape(text);
    if (name === "option" && key === "selected") {
      selected = Boolean(value);
      continue;
    }
    if (key === "value" && name === "textarea") {
      content = escape(text);
      continue;
    }
    const literal = /^(aria-|data-|contenteditable$|draggable$|value$)/i.test(key);
    if (key === "checked" || key === "selected" || typeof value === "boolean" && !literal) {
      if (value)
        start += " " + key;
      continue;
    }
    if (/^(href|src|action|formaction|poster|cite|xlink:href)$/i.test(key) && /^(javascript|vbscript|data):/i.test(text.replace(/[\u0000-\u0020]/g, "")))
      throw new Error("BingoX: unsafe server URL in " + key);
    start += " " + key + '="' + escape(text) + '"';
  }
  if (choice instanceof Set) {
    if (!multiple)
      throw new TypeError("BingoX: bind:values requires a multiple select");
  } else if (choice !== void 0 && multiple)
    throw new TypeError("BingoX: use bind:values or selected on individual options for multiple selects");
  const end = "</" + tag + ">";
  const complete = (content2) => {
    if (name === "optgroup")
      return (selection2) => start + ">" + output(content2, selection2) + end;
    const selection = typeof choice === "string" ? { value: choice, matched: false } : choice;
    let body = output(content2, selection);
    if (name === "option") {
      if (body.includes("<"))
        throw new TypeError("BingoX: option children must be text");
      const value = optionValue ?? body.replace(/[\t\n\f\r ]+/g, " ").replace(/^ | $/g, "");
      return (selection2) => {
        const active = selection2 instanceof Set ? selection2.has(value) : selection2 ? !selection2.matched && selection2.value === value : selected;
        if (active && selection2 && !(selection2 instanceof Set))
          selection2.matched = true;
        return start + (active ? " selected>" : ">") + body + end;
      };
    }
    if (name === "textarea") {
      if (body.includes("<"))
        throw new TypeError("BingoX: textarea children must be text");
      body = body.replace(/\r\n?/g, "\n");
    }
    if (voidTag.test(tag)) {
      if (body)
        throw new Error("BingoX: void elements cannot contain children");
      return start + ">";
    }
    if ((name === "pre" || name === "textarea") && body.startsWith("\n"))
      body = "\n" + body;
    return start + ">" + body + end;
  };
  const pending = content;
  return html(pending instanceof PendingBody ? new PendingBody(async (request) => complete(await pending.resolve(request))) : complete(pending));
}
export {
  asyncComponent,
  component,
  computed,
  defer,
  element,
  fragment,
  listBlock,
  pipeToWritable,
  renderToStream,
  renderToString,
  renderToStringAsync,
  signal
};
