import { type Signal } from '../reactivity/index.js';
import { type Child } from './children.js';
export { For, listBlock } from './list.js';
export { fragment, type Child } from './children.js';
export type { ForProps } from './list.js';
export type { DOMAttributes } from './jsx.js';
export type Component<Props = object> = (props: Props) => Child;
/** Mount owns the target's contents. Replacing a root disposes the old one first. */
export declare function mount(view: () => Child, target: string | Element): () => void;
/** Component setup is isolated from the surrounding dynamic expression. */
export declare const component: <P extends object>(view: Component<P>, props: P) => Child;
type FieldSource = Signal<unknown> | [() => unknown, (value: unknown) => void];
type Props = Record<string, string | boolean | (() => unknown) | FieldSource>;
/** @internal The guard already read a property on this non-null branch input. */
export declare function element<T extends NonNullable<unknown>>(tag: string | HTMLElement, input: T, children: null, readBranch: (input: T) => Child): HTMLElement;
/** A node argument fills a dynamic host in a cloned template. Three arguments with null children read .value. */
export declare function element(tag: string | HTMLElement, source: {
    readonly value: Child;
}, children: null): HTMLElement;
export declare function element(tag: string | HTMLElement, props: Props | null, children: Child[] | (() => Child), svg?: boolean): Element;
/** Hoisted static subtrees are created lazily, then cloned without sharing DOM identity. */
export declare function template(make: () => Node): () => Node;
