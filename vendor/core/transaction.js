import { flushSync } from "./index.js";
let depth = 0;
function transaction(fn) {
  const outer = depth++ === 0;
  let failed = false;
  try {
    return fn();
  } catch (error) {
    failed = true;
    throw error;
  } finally {
    if (outer && !failed && --depth === 0)
      flushSync();
    else
      depth--;
  }
}
export {
  transaction
};
