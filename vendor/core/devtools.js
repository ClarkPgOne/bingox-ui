import { onCleanup } from "./index.js";
const cap = (s) => s.length <= 160 ? s : s.slice(0, 159) + "\u2026";
const limit = 100;
function createJournal(page) {
  let entries = [];
  const names = /* @__PURE__ */ new Map();
  let nextRoot = 0;
  let sequence = 0;
  const session = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  const snapshot = () => {
    const ids = new Set(entries.map((entry) => entry.rootId));
    for (const id of names.keys()) {
      if (ids.size === limit)
        break;
      ids.add(id);
    }
    return {
      version: 1,
      session,
      roots: [...ids].sort((a, b) => a - b).map((id) => ({ id, scope: names.get(id) })),
      totalRoots: names.size,
      entries: entries.map((e) => ({ ...e, inputs: [...e.inputs] }))
    };
  };
  Object.defineProperty(page, "__BINGO_DEVTOOLS__", { configurable: true, value: snapshot });
  const publish = (transport) => {
    if (!transport)
      return;
    try {
      transport.publish(snapshot());
    } catch {
    }
  };
  return {
    connect(scope, transport) {
      names.set(++nextRoot, cap(scope));
      publish(transport);
      return nextRoot;
    },
    add(rootId, event, values, transport) {
      entries.unshift({
        id: ++sequence,
        rootId,
        scope: names.get(rootId),
        name: cap(event.name),
        kind: event.kind,
        before: values ? cap(event.before) : "[hidden]",
        after: values ? cap(event.after) : "[hidden]",
        inputs: event.inputs.slice(0, 32).map(cap)
      });
      if (entries.length > limit)
        entries.pop();
      publish(transport);
    },
    release(rootId, transport) {
      entries = entries.filter((entry) => entry.rootId !== rootId);
      names.delete(rootId);
      publish(transport);
      if (names.size)
        return;
      const hook = Object.getOwnPropertyDescriptor(page, "__BINGO_DEVTOOLS__");
      if (hook?.configurable && hook.value === snapshot)
        delete page.__BINGO_DEVTOOLS__;
      active = void 0;
    }
  };
}
let active;
function connectDevtools(scope, options = {}) {
  if (typeof window === "undefined")
    return () => {
    };
  const page = window;
  if (!active && "__BINGO_DEVTOOLS__" in page)
    return () => {
    };
  let journal;
  onCleanup(() => {
    journal?.release(rootId, options.transport);
    journal = void 0;
  });
  journal = active ??= createJournal(page);
  const rootId = journal.connect(scope, options.transport);
  const values = options.values === true;
  return (event) => journal?.add(rootId, event, values, options.transport);
}
export {
  connectDevtools
};
