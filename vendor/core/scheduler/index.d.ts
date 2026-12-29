type Callback = () => void;
type Job = {
    run(): void;
    slot?: number;
};
export declare function queueJob(job: Job | Callback): void;
export declare function cancelJob(job: Job | Callback): void;
/** @internal Used directly by reactive bindings. */
export declare function enqueue(job: Job): void;
/** @internal */
export declare function cancel(job: Job): void;
/** @internal Preserve a lone failure and surface every error in a failed batch. */
export declare function reportErrors(errors: [unknown, ...unknown[]], aggregate?: boolean): never;
export declare function reportErrors(errors: unknown[], aggregate?: boolean): void;
declare function flush(): void;
export declare function nextTick(): Promise<void>;
export { flush as flushSync };
