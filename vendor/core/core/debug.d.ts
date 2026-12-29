import { type ReadonlySignal, type Signal } from './index.js';
export interface TraceEvent {
    kind: 'state' | 'computed';
    name: string;
    before: string;
    after: string;
    inputs: string[];
}
type Sink = (event: TraceEvent) => void;
/**
 * Capture named cells created synchronously during setup. Each traced cell needs
 * an owner, so wrap mount/createRoot or call trace inside an existing root.
 * Later writes and lazy reads report to that cell's sink until its owner stops.
 */
export declare function trace<T>(setup: () => T, emit: Sink): T;
/** @internal Share the active trace with the optional store debugger. */
export declare function captureStore(): {
    read(name: string): void;
    write(name: string, previous: unknown, next: unknown): void;
} | undefined;
export declare function signal<T>(initial: T, name?: string): Signal<T>;
export declare function computed<T>(read: () => T, name: string): ReadonlySignal<T>;
export {};
