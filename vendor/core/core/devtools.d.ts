import type { TraceEvent } from './debug.js';
type Event = Omit<TraceEvent, 'kind'> & {
    kind: TraceEvent['kind'] | 'dom';
};
export type DevtoolsEntry = Event & {
    id: number;
    rootId: number;
    scope: string;
};
export type DevtoolsRoot = {
    id: number;
    scope: string;
};
export interface DevtoolsSnapshot {
    version: 1;
    session: string;
    entries: DevtoolsEntry[];
    roots: DevtoolsRoot[];
    totalRoots: number;
}
export interface DevtoolsTransport {
    publish(snapshot: DevtoolsSnapshot): void;
}
export interface DevtoolsOptions {
    values?: boolean;
    /** Publish versioned snapshots to an adapter in addition to the page hook. */
    transport?: DevtoolsTransport;
}
type RecordEvent = (event: Event) => void;
/**
 * Create an opt-in sink inside a development root. Pass it to trace().
 * Page scripts can read connected scope names even before the first event.
 * Values are hidden by default.
 */
export declare function connectDevtools(scope: string, options?: DevtoolsOptions): RecordEvent;
export {};
