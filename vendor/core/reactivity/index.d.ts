import { reportErrors } from '../scheduler/index.js';
export interface ReadonlySignal<T> {
    readonly value: T;
}
export interface Signal<T> {
    value: T;
}
export { reportErrors };
type Cleanup = () => void;
type Task = Cleanup | {
    stop(): void;
};
type Frame = {
    readonly values: object;
    capture<T>(result: T): T;
    onError?(error: unknown): void;
};
/** @internal Shared by the optional component and server entries. */
export declare function scopeContext(frame?: Frame | null): Frame | undefined;
export declare function untrack<T>(fn: () => T): T;
export declare function untrack<A, T>(fn: (value: A) => T, value: A): T;
/** @internal Let cleanup finish before reporting errors. */
export declare function disposeTask(task: Task, errors: unknown[]): void;
/** @internal A reader may unmount its owner during a nested insertion. */
export declare function ownerStopped(): boolean | undefined;
export declare class Scope {
    /** @internal */
    stopped?: boolean;
    protected tasks?: Task[];
    add(fn: Task): void;
    delete(fn: Task, unique?: boolean): void;
    stop(): void;
    clear(): void;
    setup<T>(init: () => T): T;
    setup<T>(init: (dispose: Cleanup) => T, dispose: Cleanup): T;
}
export declare function onCleanup(dispose: Cleanup): void;
export declare function createRoot<T>(setup: (dispose: Cleanup) => T, detached?: boolean): T;
export declare function isTracking(): boolean;
export declare function createDependency(): {
    track(): void;
    notify(): void;
    readonly empty: boolean;
};
/** Low-level subscription slot shared by signals and the optional store. */
export declare class Dependency {
    get empty(): boolean;
    protected first?: Reaction | Set<Reaction>;
    private second?;
    track(observer?: Reaction<unknown> | undefined): void;
    remove(sub: Reaction): void;
    notify(except?: Reaction): void;
}
export declare class Cell<T> extends Dependency implements Signal<T> {
    peek(): T;
    private data;
    constructor(initial: T);
    get value(): T;
    set value(next: T);
    write(next: T, except?: Reaction): void;
}
export declare function signal<T>(initial: T): Signal<T>;
export declare abstract class Reaction<Result = unknown> extends Scope {
    /** @internal */
    firstDep?: Dependency;
    private secondDep?;
    private rest?;
    private context?;
    protected parent: Scope | undefined;
    constructor(attached?: boolean, retainParent?: boolean);
    /** @internal Record a dependency after the source has accepted this reader. */
    link(dep: Dependency): void;
    protected unlink(): void;
    private reset;
    stop(): void;
    protected track(): Result;
    run(synchronousRead?: boolean): void;
    protected abstract execute(): Result;
    slot?: number;
    start(detachStatic?: boolean): Result;
    invalidate(): void;
}
export declare function effect(fn: () => void): Cleanup;
export declare function computed<T>(read: () => T): ReadonlySignal<T>;
