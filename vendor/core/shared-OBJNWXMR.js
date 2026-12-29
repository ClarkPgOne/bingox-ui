// packages/scheduler/dist/index.js
var queue = [];
var resolved = Promise.resolve();
var pending;
var initialSize = 0;
function enqueue(job) {
  if (job.slot)
    return;
  job.slot = queue.push(job);
  pending ??= resolved.then(() => {
    try {
      flush();
    } finally {
      pending = void 0;
    }
  });
}
function cancel(job) {
  if (job.slot) {
    queue[job.slot - 1] = void 0;
    job.slot = 0;
  }
}
function reportErrors(errors, aggregate) {
  if (!aggregate && errors.length === 1)
    throw errors[0];
  if (errors.length)
    throw new AggregateError(errors, "BingoX: batch failed");
}
function flush() {
  if (initialSize)
    return;
  initialSize = queue.length;
  let runs;
  const errors = [];
  let i = 0;
  try {
    for (; i < queue.length; i++) {
      const job = queue[i];
      if (!job)
        continue;
      job.slot = 0;
      if (i >= initialSize) {
        runs ??= /* @__PURE__ */ new Map();
        const count = runs.get(job) ?? 0;
        if (count === 100 || count === 99 && queue.indexOf(job) < initialSize) {
          errors.push(Error("BingoX: circular updates"));
          break;
        }
        runs.set(job, count + 1);
      }
      try {
        job.run();
      } catch (error) {
        errors.push(error);
      }
    }
  } finally {
    for (; i < queue.length; i++) {
      const job = queue[i];
      if (job)
        job.slot = 0;
    }
    initialSize = queue.length = 0;
  }
  reportErrors(errors);
}
function nextTick() {
  return pending ?? resolved;
}

// packages/reactivity/dist/index.js
var owner;
var active;
var context;
function scopeContext(frame) {
  if (frame !== void 0 && owner)
    context = frame ?? void 0;
  return context;
}
function untrack(fn, value) {
  const previous = active, parent = context;
  active = void 0;
  try {
    if (arguments.length === 1)
      return fn();
    const result = fn(value);
    return context && context !== parent ? context.capture(result) : result;
  } finally {
    active = previous;
    context = parent;
  }
}
function disposeTask(task, errors) {
  try {
    if (typeof task === "function")
      task();
    else
      task.stop();
  } catch (error) {
    errors.push(error);
  }
}
function rollback(error, task) {
  const errors = [error];
  disposeTask(task, errors);
  return reportErrors(errors);
}
function ownerStopped() {
  return owner?.stopped;
}
var Scope = class {
  add(fn) {
    ;
    (this.tasks ??= []).push(fn);
  }
  // Roots and attached observers register one private handle each. Look from
  // the front for those handles unless the tail matches. Other callbacks may
  // repeat, so they must always remove the newest matching registration.
  delete(fn, unique) {
    const tasks = this.tasks;
    if (tasks) {
      const i = unique && tasks.at(-1) !== fn ? tasks.indexOf(fn) : tasks.lastIndexOf(fn);
      if (i >= 0)
        tasks.splice(i, 1);
    }
  }
  stop() {
    this.clear();
  }
  clear() {
    const tasks = this.tasks;
    if (!tasks)
      return;
    this.tasks = void 0;
    untrack(() => {
      const errors = [];
      for (let i = tasks.length; i; )
        disposeTask(tasks[--i], errors);
      reportErrors(errors, tasks.length > 1);
    });
  }
  setup(init, dispose) {
    const parent = owner;
    owner = this;
    try {
      return untrack(dispose ? () => init(dispose) : init);
    } catch (error) {
      return rollback(error, dispose ?? this);
    } finally {
      owner = parent;
      if (this.stopped)
        this.clear();
    }
  }
};
function onCleanup(dispose) {
  if (!owner)
    throw Error("BingoX: onCleanup needs a root");
  owner.add(dispose);
}
function createRoot(setup, detached) {
  const scope = new Scope();
  let parent = detached ? void 0 : owner;
  parent?.add(dispose);
  function dispose() {
    parent?.delete(dispose, true);
    parent = void 0;
    scope.stopped = true;
    scope.clear();
  }
  return scope.setup(setup, dispose);
}
function isTracking() {
  return !!active;
}
function createDependency() {
  return new Dependency();
}
var Dependency = class {
  get empty() {
    return !this.first;
  }
  track(observer = active) {
    if (!observer)
      return;
    const current = this.first;
    if (!current)
      this.first = observer;
    else if (current === observer || this.second === observer)
      return;
    else if (current instanceof Set) {
      if (current.has(observer))
        return;
      current.add(observer);
    } else if (!this.second)
      this.second = observer;
    else {
      this.first = /* @__PURE__ */ new Set([current, this.second, observer]);
      this.second = void 0;
    }
    observer.link(this);
  }
  remove(sub) {
    const current = this.first;
    if (current === sub || current instanceof Set && current.delete(sub) && !current.size) {
      if (this.first = this.second)
        this.second = void 0;
    } else if (this.second === sub)
      this.second = void 0;
  }
  notify(except) {
    const current = this.first;
    if (current instanceof Set) {
      for (const sub of current)
        if (sub !== except)
          sub.invalidate();
    } else {
      const second = this.second;
      if (current !== except)
        current?.invalidate();
      if (second !== except)
        second?.invalidate();
    }
  }
};
var Cell = class extends Dependency {
  peek() {
    return this.data;
  }
  constructor(initial) {
    super();
    this.data = initial;
    this.first = void 0;
  }
  get value() {
    this.track();
    return this.data;
  }
  set value(next) {
    this.write(next);
  }
  // Low-level callers can exclude an observer when forwarding a value.
  write(next, except) {
    if (Object.is(this.data, next))
      return;
    this.data = next;
    this.notify(except);
  }
};
function signal(initial, field) {
  const cell = new Cell(initial);
  if (typeof field === "string")
    context?.remember?.(field, cell);
  return cell;
}
var Reaction = class extends Scope {
  // Bindings owned only by their scope need no permanent reference back to it.
  constructor(attached = true, retainParent = true) {
    super();
    if (context)
      this.context = context;
    if (attached) {
      if (retainParent)
        this.parent = owner;
      owner?.add(this);
    }
  }
  /** @internal Record a dependency after the source has accepted this reader. */
  link(dep) {
    if (!this.firstDep)
      this.firstDep = dep;
    else if (!this.secondDep)
      this.secondDep = dep;
    else
      (this.rest ??= []).push(dep);
  }
  unlink() {
    this.firstDep?.remove(this);
    this.firstDep = void 0;
    if (!this.secondDep)
      return;
    this.secondDep.remove(this);
    this.secondDep = void 0;
    const deps = this.rest;
    if (deps) {
      if (deps.length > 128)
        this.rest = void 0;
      while (deps.length)
        deps.pop().remove(this);
    }
  }
  reset() {
    if (this.firstDep)
      this.unlink();
    this.clear();
  }
  stop() {
    if (this.stopped)
      return;
    this.stopped = true;
    this.context = void 0;
    cancel(this);
    this.parent?.delete(this, true);
    this.parent = void 0;
    this.reset();
  }
  // Reruns keep any new dependencies on failure so a later write can recover.
  track() {
    const previous = active, frame = context, parent = owner;
    context = this.context;
    owner = active = this;
    try {
      return this.execute();
    } finally {
      active = previous;
      context = frame;
      owner = parent;
      if (this.stopped)
        this.reset();
    }
  }
  // Only scheduled reruns report to a boundary. A synchronous computed read
  // must throw to its caller so local try/catch and normal setup cleanup work.
  run(synchronousRead) {
    if (this.stopped)
      return;
    try {
      this.reset();
      if (!this.stopped)
        this.track();
    } catch (error) {
      const handle = !synchronousRead && this.context?.onError;
      if (!handle)
        throw error;
      handle(error);
    }
  }
  // Only setup needs failure cleanup and detachment. The common rerun calls track directly.
  start(detachStatic) {
    try {
      return this.track();
    } catch (error) {
      rollback(error, this);
    } finally {
      if (detachStatic && !this.firstDep && !this.tasks?.length)
        owner?.delete(this);
    }
  }
  invalidate() {
    enqueue(this);
  }
};
var Effect = class extends Reaction {
  slot = 0;
  #fn;
  constructor(fn) {
    super();
    this.#fn = fn;
  }
  execute() {
    const fn = this.#fn;
    fn();
  }
  stop() {
    this.#fn = void 0;
    super.stop();
  }
};
function effect(fn) {
  const watcher = new Effect(fn);
  watcher.start();
  return () => watcher.stop();
}
var Computed = class extends Reaction {
  #dep = new Dependency();
  // A third state distinguishes reentrant reads from ordinary invalidation.
  #dirty = true;
  #cached;
  #read;
  constructor(read) {
    super();
    this.#read = read;
  }
  stop() {
    this.#cached = void 0;
    super.stop();
  }
  invalidate() {
    if (!this.firstDep || this.#dirty === null)
      return;
    this.#dirty = true;
    this.#cached = void 0;
    this.unlink();
    this.#dep.notify();
  }
  execute() {
    const read = this.#read;
    this.#dirty = null;
    try {
      this.#cached = read();
      this.#dirty = false;
    } catch (error) {
      this.#dirty = true;
      if (this.#dep.empty)
        this.unlink();
      throw error;
    }
  }
  get value() {
    if (this.stopped)
      return untrack(this.#read);
    if (this.#dirty === null)
      throw new Error("BingoX: circular computed");
    this.#dep.track();
    if (this.#dirty)
      this.run(true);
    const result = this.#cached;
    if (this.stopped)
      this.#cached = void 0;
    return result;
  }
};
function computed(read) {
  return new Computed(read);
}

export {
  reportErrors,
  flush,
  nextTick,
  scopeContext,
  untrack,
  disposeTask,
  ownerStopped,
  Scope,
  onCleanup,
  createRoot,
  isTracking,
  createDependency,
  Dependency,
  signal,
  Reaction,
  effect,
  computed
};
