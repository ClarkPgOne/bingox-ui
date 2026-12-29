import { onCleanup, signal, untrack } from "./index.js";
function context(signal2, sink) {
  return { signal: signal2, isCurrent: () => sink.current };
}
function watch(task, sink) {
  Promise.resolve(task).then((data) => sink.notify?.({ status: "success", data }), (error) => sink.notify?.({ status: "error", error }));
}
function abort(job) {
  job.sink.notify = void 0;
  job.resolve(void 0);
  if (job.controller)
    untrack(() => job.controller.abort());
}
function action(run, { mode = "exclusive" } = {}) {
  if (!["exclusive", "latest", "queue", "parallel"].includes(mode))
    throw new RangeError("BingoX: invalid action mode");
  const state = signal({ status: "idle" });
  const pending = signal(false);
  const active = /* @__PURE__ */ new Set();
  const waiting = [];
  let current;
  let previous;
  let callback = run;
  function start(job, replaced) {
    if (current)
      current.sink.current = false;
    current = job;
    job.sink.current = true;
    job.controller = new AbortController();
    active.add(job);
    pending.value = true;
    state.value = { status: "running" };
    if (replaced) {
      abort(replaced);
      if (!active.has(job))
        return;
    }
    const { signal: signal2 } = job.controller;
    function finish(outcome) {
      if (!active.delete(job))
        return;
      job.sink.notify = void 0;
      if (current === job) {
        job.sink.current = false;
        state.value = outcome;
        current = void 0;
      }
      job.resolve(outcome.status === "success" ? outcome.data : void 0);
      const next = waiting.shift();
      if (next)
        start(next);
      else
        pending.value = active.size > 0;
    }
    job.sink.notify = finish;
    try {
      untrack(() => watch(callback.apply(context(signal2, job.sink), job.args), job.sink));
    } catch (error) {
      watch(Promise.reject(error), job.sink);
    }
  }
  function cancel() {
    const jobs = [...active, ...waiting];
    active.clear();
    waiting.length = 0;
    if (current)
      current.sink.current = false;
    current = void 0;
    pending.value = false;
    state.value = { status: "idle" };
    for (const job of jobs)
      abort(job);
  }
  function invoke(...args) {
    if (!callback)
      return Promise.resolve(void 0);
    if (mode === "exclusive" && current)
      return current.result;
    const replaced = mode === "latest" ? current : void 0;
    if (replaced)
      active.delete(replaced);
    previous = args;
    let resolve;
    const result = new Promise((accept) => {
      resolve = accept;
    });
    const next = { args, result, resolve, sink: { current: false } };
    if (mode === "queue" && current)
      waiting.push(next);
    else
      start(next, replaced);
    return result;
  }
  function reset() {
    previous = void 0;
    cancel();
  }
  onCleanup(() => {
    callback = void 0;
    reset();
  });
  const handle = Object.assign(invoke, {
    cancel,
    reset,
    retry: () => previous ? invoke(...previous) : Promise.resolve(void 0)
  });
  return Object.defineProperties(handle, {
    pending: { get: () => pending.value },
    success: { get: () => state.value.status === "success" },
    data: { get: () => state.value.status === "success" ? state.value.data : void 0 },
    error: { get: () => state.value.status === "error" ? state.value.error : void 0 }
  });
}
export {
  action
};
