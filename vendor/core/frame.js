import { createRoot, flushSync, onCleanup } from "./index.js";
function scheduleFrames(count, work, options = {}) {
  const budget = options.budgetMs ?? 4;
  if (!Number.isSafeInteger(count) || count < 0)
    throw new RangeError("BingoX: count must be a non-negative safe integer");
  if (!Number.isFinite(budget) || budget <= 0)
    throw new RangeError("BingoX: budgetMs must be positive and finite");
  if (typeof work !== "function")
    throw new TypeError("BingoX: work must be a function");
  let resolve;
  let reject;
  const done = new Promise((yes, no) => {
    resolve = yes;
    reject = no;
  });
  let signal = options.signal;
  let step = work;
  let release;
  let frame;
  let index = 0;
  let running = false;
  let cancelled = false;
  function finish(status, reason) {
    if (!step)
      return;
    step = void 0;
    if (frame !== void 0)
      cancelAnimationFrame(frame);
    signal?.removeEventListener("abort", cancel);
    signal = void 0;
    release?.();
    release = void 0;
    if (status === "failed")
      reject(reason);
    else
      resolve(status);
  }
  function cancel() {
    cancelled = true;
    if (!running)
      finish("cancelled");
  }
  function schedule() {
    try {
      frame = requestAnimationFrame(run);
    } catch (error) {
      finish("failed", error);
    }
  }
  function run(timestamp) {
    frame = void 0;
    if (!step)
      return;
    running = true;
    const errors = [];
    try {
      const deadline = Math.min(timestamp, performance.now()) + budget;
      do {
        const result = step(index++);
        if (result && typeof result.then === "function") {
          Promise.resolve(result).catch(() => {
          });
          throw new TypeError("BingoX: frame work must be synchronous");
        }
      } while (!cancelled && index < count && performance.now() < deadline);
    } catch (error) {
      errors.push(error);
    }
    try {
      flushSync();
    } catch (error) {
      errors.push(error);
    }
    running = false;
    if (errors.length)
      finish("failed", errors.length === 1 ? errors[0] : new AggregateError(errors, "BingoX: frame failed"));
    else if (cancelled)
      finish("cancelled");
    else if (index === count)
      finish("completed");
    else
      schedule();
  }
  if (signal?.aborted)
    cancel();
  else if (count === 0)
    finish("completed");
  else {
    release = createRoot((dispose) => {
      onCleanup(() => {
        release = void 0;
        cancel();
      });
      return dispose;
    });
    signal?.addEventListener("abort", cancel, { once: true });
    schedule();
  }
  return { done, cancel };
}
export {
  scheduleFrames
};
