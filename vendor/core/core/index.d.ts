export { isTracking, scopeContext, createDependency, Dependency, signal, computed, effect, onCleanup, createRoot, untrack, } from '../reactivity/index.js';
export type { Signal, ReadonlySignal } from '../reactivity/index.js';
export { nextTick, flushSync } from '../scheduler/index.js';
export { mount, element, template, fragment, component, For, listBlock } from '../runtime-dom/index.js';
export type { Child, Component, DOMAttributes, ForProps } from '../runtime-dom/index.js';
/** Compile-time macro: only valid as a component-level const initializer in JSX/TSX. */
export declare function derived<T>(_read: () => T): T;
export { lazy } from './lazy.js';
export type { LazyOptions } from './lazy.js';
