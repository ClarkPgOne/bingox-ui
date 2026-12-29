import { type Component } from './index.js';
import type { LazyOptions } from './lazy.js';
type CancellableLoader<P> = (signal: AbortSignal) => Promise<{
    default: Component<P>;
}>;
/** Load a component once and abort an unused pending request after its last owner leaves. */
export declare function cancellableLazy<P extends object = object>(load: CancellableLoader<P>, options?: LazyOptions): Component<P>;
export {};
