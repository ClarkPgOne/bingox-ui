import { type Component } from './index.js';
export interface Embedded<P extends object> {
    /** Replace all props. Omitted optional fields disappear. */
    update(next: P): void;
    /** Stop updates and release the container. Safe to call repeatedly. */
    dispose(): void;
}
/** Give a compiled BingoX component exclusive ownership of a host's children. */
export declare function embed<P extends object>(view: Component<P>, target: string | Element, initial: NoInfer<P>): Embedded<P>;
