/**
 * Group synchronous signal writes and commit their effects once on the outer call.
 * A callback failure leaves the scheduled work for the normal microtask drain.
 */
export declare function transaction<T>(fn: () => T): T;
