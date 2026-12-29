type Opaque = Function | Date | RegExp | Error | Promise<unknown> | ReadonlyMap<unknown, unknown> | ReadonlySet<unknown> | WeakMap<object, unknown> | WeakSet<object> | ArrayBuffer | ArrayBufferView;
export type ContextValue<T> = T extends Opaque ? T : T extends object ? {
    readonly [K in keyof T]: ContextValue<T[K]>;
} : T;
export declare class ProviderViews {
    readonly views: WeakMap<object, object>;
    readonly sources: WeakMap<object, object>;
}
/** Present a live view without freezing the provider's records or subscribing to unused fields. */
export declare function contextValue<T>(value: T, owner?: ProviderViews): ContextValue<T>;
/** Restore only the provider's own views. Never rewrite a consumer's still-readable proposal. */
export declare function proposal<T>(next: T, owner: ProviderViews): T;
export {};
