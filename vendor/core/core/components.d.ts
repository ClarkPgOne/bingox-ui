import { type Child } from './index.js';
import { type ContextValue } from './readonly-context.js';
export type { ContextValue } from './readonly-context.js';
type Key = string | symbol;
type Update<T> = (next: T) => void;
interface Token<T> {
    readonly key: symbol;
    readonly defaultValue: T;
}
/** Share a token across roots. Values and write permissions belong to individual providers. */
export interface Context<T> extends Token<T> {
    provide(value: T, update?: Update<T>): void;
    use(): ContextValue<T>;
    useSetter(): Update<T>;
}
export interface ContextTraceEvent {
    readonly kind: 'provide' | 'consume' | 'setter' | 'update';
    /** IDs belong to one trace. Zero denotes a default or a legacy low-level provider. */
    readonly token: number;
    readonly provider: number;
    readonly writable: boolean;
}
/** Trace token methods in the current subtree without recording values or retaining providers. */
export declare function traceContext(listener: (event: ContextTraceEvent) => void): () => void;
export declare function createContext<T>(): Context<T | undefined>;
export declare function createContext<T>(fallback: T): Context<T>;
export declare function provide<T>(token: Token<T>, value: NoInfer<T>): void;
export declare function provide<T>(token: Key, value: T): void;
export declare function inject<T>(token: Token<T>): T;
export declare function inject<T>(token: Key): T | undefined;
export declare function inject<T>(token: Key, fallback: T): T;
/** Prop pairs understood by JSX bind:name and emit('update:name', value). */
export type ModelProps<K extends string, T> = {
    readonly [P in K]: T;
} & {
    [P in K as `onUpdate${Capitalize<P>}`]: (next: T) => void;
};
/** Event payload tuples become listener props, including events with no arguments. */
export type EventProps<Events extends {
    [K in keyof Events]: unknown[];
}> = {
    [K in keyof Events & string as K extends `update:${infer Model}` ? `onUpdate${Capitalize<Model>}` : `on${Capitalize<K>}`]?: (...args: Events[K]) => void;
};
export interface Ref<T> {
    current: T | null;
}
export type ComponentRef<T> = Ref<T> | ((instance: T | null) => void);
export type WithRef<T> = {
    ref?: ComponentRef<T>;
};
export declare function createRef<T>(): Ref<T>;
type EventArgs<Events extends {
    [K in keyof Events]: unknown[];
}> = {
    [K in keyof Events & string]: [name: K, ...args: Events[K]];
}[keyof Events & string];
export declare function emit<Events extends {
    [K in keyof Events]: unknown[];
} = Record<string, unknown[]>>(...event: EventArgs<Events>): void;
/** Compile-time call. Only the supplied public handle is assigned to the parent's ref. */
export declare function expose<T extends object>(handle: T): void;
export type Slots<Name extends string, Data = void> = {
    [K in Name]?: (data: Data) => Child;
};
type SlotProps<Name extends string, Data> = {
    name: Name;
    slots?: Slots<Name, Data>;
    children?: Child;
} & ([Data] extends [void] ? {
    data?: Data;
} : {
    data: Data;
});
/** Resolve a named render function when the outlet is read. Only a missing slot uses fallback. */
export declare function Slot<Name extends string, Data = void>(props: SlotProps<Name, Data>): Child;
