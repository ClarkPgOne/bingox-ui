import { type Child, type Component, type ForProps, type Signal } from './index.js';
import { type RenderErrorHandler } from './error-context.js';
export { signal, computed } from './index.js';
export type { RenderErrorContext, RenderErrorHandler } from './error-context.js';
export interface HydrationMismatch {
    kind: 'element' | 'text' | 'extra' | 'list';
    parent: Node;
    actual: Node | null;
    expected?: string;
}
export interface HydrationOptions {
    onMismatch?: (difference: HydrationMismatch) => void;
    /** Observe hydration and cleanup failures without replacing the thrown error. */
    onError?: RenderErrorHandler;
    /** Require row markers. If missing, never adopt fields by row position. */
    keyed?: boolean;
}
type Binding = Signal<unknown> | [() => unknown, (value: unknown) => void];
type Props = Record<string, string | boolean | (() => unknown) | Binding>;
type Source = {
    readonly value: unknown;
};
declare class Claim {
    readonly run: (position: Position) => void;
    readonly tag?: string | undefined;
    constructor(run: (position: Position) => void, tag?: string | undefined);
}
declare const fieldKeys: readonly ["id", "name", "type"];
type Identity = Record<(typeof fieldKeys)[number], string>;
declare class Position {
    readonly parent: Node;
    readonly report?: HydrationOptions['onMismatch'];
    readonly keyed: boolean;
    next: ChildNode | null;
    readonly end: ChildNode | null;
    private body?;
    constructor(parent: Node, report?: HydrationOptions['onMismatch'], keyed?: boolean, next?: ChildNode | null, end?: ChildNode | null);
    rows(): Position;
    list(): Position;
    finishRows(): void;
    marker(): Comment;
    discard(): void;
    finish(): void;
    text(value: string): Text;
    tag(name: string, svg: boolean, identity?: Identity): Element;
}
export declare function element(tag: string, props: Props | Source | null, children: unknown, svg?: boolean): Element | Claim;
export declare function fragment(children: Child[]): DocumentFragment | Claim;
export declare function component<P extends object>(view: Component<P>, props: P): unknown;
type AccessorRow = ForProps<unknown>['children'];
type TextRow = (item: unknown, index: number) => Child;
export declare function listBlock(props: Pick<ForProps<unknown>, 'each' | 'by'> & {
    children: AccessorRow | TextRow;
}, tag?: string, attrs?: Record<string, string | boolean> | null, indexed?: boolean): unknown;
/** Attach a hydration-compiled view to an existing HTML container. */
export declare function hydrate(view: () => unknown, target: string | Element, options?: HydrationOptions): () => void;
