import { type RenderErrorHandler } from './error-context.js';
export { signal, computed } from './index.js';
export type { RenderErrorContext, RenderErrorHandler } from './error-context.js';
export interface RenderOptions {
    /** Write public row keys into HTML comments for matching during hydration. */
    keyed?: boolean;
    /** Observe rendering and cleanup failures without changing the thrown error. */
    onError?: RenderErrorHandler;
}
export type StreamPipeEvent = {
    type: 'write';
    index: number;
    length: number;
} | {
    type: 'close';
} | {
    type: 'abort';
    error: unknown;
};
/** Options for piping ordered server chunks through a WHATWG WritableStream. */
export interface StreamPipeOptions {
    /** Abort the producer and destination when the request is cancelled. */
    signal?: AbortSignal;
    /** Leave the destination open after the final chunk. Defaults to true. */
    close?: boolean;
    /** Observe pipe progress without changing backpressure or error behavior. */
    onEvent?: (event: StreamPipeEvent) => void;
}
type Attributes = Record<string, unknown>;
type Source = {
    readonly value: unknown;
};
type Rows<T, Item = () => T, Index = () => number> = {
    each: readonly T[];
    by: (item: T) => PropertyKey;
    children: (item: Item, index: Index) => unknown;
};
/** Render one synchronous snapshot. Dispose computations and cleanup handlers even on failure. */
export declare function renderToString(view: () => unknown, options?: RenderOptions): string;
/** Render a single ordered snapshot that can include nested asynchronous components. */
export declare function renderToStringAsync(view: View, options?: RenderOptions & {
    signal?: AbortSignal;
}): Promise<string>;
type View = () => unknown;
declare class DeferredSection {
    readonly resolve: (signal?: AbortSignal) => Promise<View>;
    constructor(resolve: (signal?: AbortSignal) => Promise<View>);
}
export type StreamSection = View | PromiseLike<View> | DeferredSection;
/** Create a server JSX component. Data loading and reactive view setup run in separate phases. */
export declare function asyncComponent<P extends object, T>(load: (props: P, signal?: AbortSignal) => PromiseLike<T>, view: (data: T, props: P) => unknown): (props: P) => JSX.Element;
/** Start a data load only when the consumer requests this section. */
export declare function defer<T>(load: (signal?: AbortSignal) => PromiseLike<T>, view: (data: T) => unknown): DeferredSection;
/** Yield one escaped snapshot per pull, resolving deferred sections in order. */
export declare function renderToStream(views: Iterable<StreamSection> | AsyncIterable<StreamSection>, signal?: AbortSignal, options?: RenderOptions): AsyncGenerator<string, void, void>;
/**
 * Consume a server stream with writer backpressure.
 *
 * The source is pulled one section at a time. The writer is awaited before
 * each write, so a slow response never causes an unbounded chunk queue. A
 * cancelled request closes the source and aborts the destination.
 */
export declare function pipeToWritable(source: AsyncIterable<string>, destination: WritableStream<string>, options?: StreamPipeOptions): Promise<void>;
export declare function fragment(children: readonly unknown[]): {};
export declare function component<P>(view: (props: P) => unknown, props: P): unknown;
export declare function listBlock<T>(props: Rows<T>): object;
export declare function listBlock<T>(props: Rows<T, T, number>, tag: string, attrs?: Attributes | null, indexed?: boolean): object;
export declare function element(tag: string, data: Attributes | Source | null, children: unknown, svg?: boolean): {};
