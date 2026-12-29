import {
  Dependency,
  Reaction,
  untrack
} from "./shared-OBJNWXMR.js";

// packages/core/dist/compute.js
var Item = class extends Reaction {
  item;
  select;
  mark;
  count = 0;
  queued = true;
  value;
  constructor(item, select, mark) {
    super(false);
    this.item = item;
    this.select = select;
    this.mark = mark;
  }
  execute() {
    const select = this.select;
    this.value = select(this.item);
  }
  invalidate() {
    this.unlink();
    this.mark(this);
  }
};
var negativeZero = /* @__PURE__ */ Symbol();
var Aggregate = class _Aggregate extends Reaction {
  source;
  select;
  kind;
  dependency = new Dependency();
  rows = /* @__PURE__ */ new Map();
  dirty = [];
  structural = true;
  reading = false;
  pending = false;
  sequence = [];
  total = 0;
  magnitude = 0;
  ordered = false;
  result;
  constructor(source, select, kind, attached = true) {
    super(attached);
    this.source = source;
    this.select = select;
    this.kind = kind;
  }
  // A shared input can invalidate every row at once. Wake consumers only
  // once per pending read, including when an earlier selector threw.
  notify() {
    if (this.pending)
      return;
    this.pending = true;
    this.dependency.notify();
  }
  mark = (entry) => {
    if (!entry.queued) {
      entry.queued = true;
      this.dirty.push(entry);
    }
    this.notify();
  };
  invalidate() {
    this.structural = true;
    this.notify();
  }
  // Observe the array separately from its members. Reorders and replacements can
  // change membership, but do not invalidate selectors on retained objects.
  execute() {
    const read = this.source;
    const items = read();
    const sequence = [];
    for (const entry of this.rows.values())
      entry.count = 0;
    for (let i = 0, length = items.length; i < length; i++) {
      if (!(i in items))
        continue;
      const item = items[i];
      const key = Object.is(item, -0) ? negativeZero : item;
      let entry = this.rows.get(key);
      if (!entry) {
        entry = new Item(item, this.select, this.mark);
        this.rows.set(key, entry);
        this.dirty.push(entry);
      }
      entry.count++;
      sequence.push(entry);
    }
    this.prune(false);
    this.sequence = sequence;
    this.structural = false;
  }
  prune(all) {
    let errors;
    let removed = false;
    for (const [key, entry] of this.rows) {
      if (!all && entry.count)
        continue;
      if (entry.queued)
        removed = true;
      this.rows.delete(key);
      try {
        entry.stop();
      } catch (error) {
        ;
        (errors ??= []).push(error);
      }
    }
    if (removed && !all)
      this.dirty = this.dirty.filter((entry) => entry.count);
    if (errors?.length === 1)
      throw errors[0];
    if (errors)
      throw new AggregateError(errors, "BingoX: aggregate cleanup failed");
  }
  amount(value) {
    return this.kind === "count" ? Number(Boolean(value)) : Number(value);
  }
  // Delta arithmetic is exact only within the safe integer range. Preserve array
  // order for fractional numbers, non-finite values and large cancelling sums.
  accumulate(value, count) {
    this.total += value * count;
    if (this.ordered)
      return;
    this.magnitude += Math.abs(value) * count;
    if (!Number.isSafeInteger(value) || !Number.isSafeInteger(this.magnitude))
      this.ordered = true;
  }
  refresh() {
    let rebuild = this.structural || this.ordered;
    if (this.structural)
      this.run(true);
    const queue = this.dirty;
    for (let i = 0; i < queue.length; i++) {
      const entry = queue[i];
      const previous = entry.value;
      try {
        entry.run(true);
      } catch (error) {
        queue.splice(0, i);
        throw error;
      }
      entry.queued = false;
      if (rebuild || Object.is(previous, entry.value))
        continue;
      if (this.kind === "group")
        rebuild = true;
      else {
        this.accumulate(this.amount(previous), -entry.count);
        this.accumulate(this.amount(entry.value), entry.count);
      }
    }
    queue.length = 0;
    if (this.kind === "group") {
      if (!rebuild)
        return this.result;
      const groups = /* @__PURE__ */ new Map();
      this.sequence.forEach(({ item, value: key }) => {
        const group = groups.get(key);
        if (group)
          group.push(item);
        else
          groups.set(key, [item]);
      });
      return groups;
    }
    if (rebuild || this.ordered) {
      this.total = this.magnitude = 0;
      this.ordered = false;
      for (const entry of this.sequence)
        this.accumulate(this.amount(entry.value), 1);
    }
    return this.kind === "average" ? this.total / this.sequence.length : this.total;
  }
  get value() {
    if (this.reading)
      throw new Error("BingoX: circular aggregate");
    if (this.stopped) {
      const once = new _Aggregate(this.source, this.select, this.kind, false);
      this.reading = true;
      try {
        return untrack(() => once.value);
      } finally {
        this.reading = false;
        once.stop();
      }
    }
    this.dependency.track();
    if (this.structural || this.dirty.length) {
      this.reading = true;
      try {
        return this.result = untrack(() => this.refresh());
      } catch (error) {
        if (this.structural) {
          try {
            this.release();
          } catch (cleanup) {
            throw new AggregateError([error, cleanup], "BingoX: aggregate rollback failed");
          }
        } else {
          this.result = void 0;
          this.structural = true;
        }
        throw error;
      } finally {
        this.reading = this.pending = false;
        if (this.stopped)
          this.release();
      }
    }
    return this.result;
  }
  release() {
    this.result = void 0;
    this.sequence = [];
    this.dirty = [];
    this.prune(true);
  }
  stop() {
    if (this.stopped)
      return;
    try {
      super.stop();
    } finally {
      if (!this.reading)
        this.release();
    }
  }
};
function macro() {
  throw new Error("BingoX: use a component-level const in JSX or call .track() in TypeScript");
}
function sumBy(_rows, _select) {
  return macro();
}
sumBy.track = (rows, select) => new Aggregate(rows, select, "sum");
function avgBy(_rows, _select) {
  return macro();
}
avgBy.track = (rows, select) => new Aggregate(rows, select, "average");
function countBy(_rows, _select) {
  return macro();
}
countBy.track = (rows, select) => new Aggregate(rows, select, "count");
function groupBy(_rows, _select) {
  return macro();
}
groupBy.track = (rows, select) => new Aggregate(rows, select, "group");
export {
  avgBy,
  countBy,
  groupBy,
  sumBy
};
