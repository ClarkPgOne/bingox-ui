import { type Child, type Component } from '../runtime-dom/index.js';
export interface LazyOptions {
    fallback?: () => Child;
    /** Render a failed module request. The second argument retries the request. */
    error?: (reason: unknown, retry: () => void) => Child;
}
/** Cache a successful module load across mounts and ignore resolutions after unmount. */
export declare function lazy<P extends object = object>(load: () => Promise<{
    default: Component<P>;
}>, options?: LazyOptions): Component<P>;
