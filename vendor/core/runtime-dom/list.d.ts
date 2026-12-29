import { Block, type Child } from './children.js';
export interface ForProps<T> {
    each: readonly T[];
    by: (item: T) => PropertyKey;
    children: (item: () => T, index: () => number) => Child;
}
type Projection<T> = {
    tag: string;
    attrs?: Record<string, string | boolean> | null;
    read: (value: T, index: number) => Child;
    indexed?: boolean;
};
type Source<T> = Pick<ForProps<T>, 'each' | 'by'> & {
    children: ForProps<T>['children'] | Projection<T>['read'];
};
export declare function For<T>(props: ForProps<T>): DocumentFragment;
/** Called for a direct JSX child of an HTML element, never for user-defined components named For. */
export declare function listBlock<T>(props: Source<T>, tag?: string, attrs?: Projection<T>['attrs'], indexed?: boolean): Block;
export {};
