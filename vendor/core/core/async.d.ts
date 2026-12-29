export type ActionMode = 'exclusive' | 'latest' | 'queue' | 'parallel';
export interface ActionContext {
    readonly signal: AbortSignal;
    /** True only while this invocation owns the displayed outcome. */
    isCurrent(): boolean;
}
export interface Action<Args extends unknown[], Result> {
    (...args: Args): Promise<Result | undefined>;
    readonly pending: boolean;
    readonly success: boolean;
    readonly data: Result | undefined;
    readonly error: unknown;
    cancel(): void;
    reset(): void;
    retry(): Promise<Result | undefined>;
}
/** Create during component setup. A failed invocation reports through error and resolves undefined. */
export declare function action<Args extends unknown[], T>(run: (this: ActionContext, ...args: Args) => T | PromiseLike<T>, { mode }?: {
    mode?: ActionMode;
}): Action<Args, T>;
