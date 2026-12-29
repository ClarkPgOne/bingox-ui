type Unmount = () => void;
type Loader = () => Promise<{
    default: (host: Element) => Unmount;
}>;
export interface Island {
    /** Start immediately, or join the existing activation. */
    activate(): Promise<void>;
    /** Cancel a pending mount or unmount the active island. Safe to call repeatedly. */
    dispose(): void;
    /** Resolves at the first mount or cancellation. Loading and mounting failures reject it. */
    readonly ready: Promise<'active' | 'disposed'>;
}
export interface IslandOptions {
    /** Activate on interaction and replay eligible clicks, input and change after hydration. */
    replay?: boolean;
}
/** Leave the existing HTML alone until the island's own mount function takes over. */
export declare function activateWhenVisible(host: Element, load: Loader, options?: IslandOptions): Island;
export {};
