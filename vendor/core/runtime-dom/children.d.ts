import { Reaction } from '../reactivity/index.js';
export type Child = Node | string | number | bigint | boolean | null | undefined | readonly Child[] | (() => Child) | Block;
/** Compiler-only mount instruction for children that can write straight into their parent. */
export declare class Block {
    readonly insert: (parent: Node, before: Node | null) => void;
    constructor(insert: (parent: Node, before: Node | null) => void);
}
/** Share the same node/region update code between arbitrary expressions and compiled rows. */
export declare class Binding<Row extends object = never> extends Reaction<Child> {
    /** @internal A verified branch passes its model directly to a shared reader. */
    input?: unknown;
    private text?;
    protected head?: Comment;
    private tail?;
    protected reader?: ((input: unknown) => Child) | Row;
    constructor(read: ((input: unknown) => Child) | Row | undefined, input?: unknown, attached?: boolean);
    insert(parent: Node, before?: Node | null): void;
    protected renderValue(value: Child): Child;
    private region;
    protected execute(): Child;
}
export declare function append(parent: Node, child: Child, before?: Node | null): void;
export declare function fragment(children: Child[]): DocumentFragment;
