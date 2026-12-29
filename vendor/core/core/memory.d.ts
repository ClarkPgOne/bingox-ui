import { type Child, type Signal } from './index.js';
type Lifetime = number | `${number}${'ms' | 's' | 'm' | 'h' | 'd'}`;
type StorageMode = 'memory' | 'session' | 'local';
interface DraftIdentity {
    /** Separate users who edit the same record on this device. */
    account?: string;
    /** Change when a draft's schema becomes incompatible. */
    version?: string | number;
}
export interface RememberOptions extends DraftIdentity {
    key?: string;
    validate?: (value: unknown) => boolean;
    ttl?: Lifetime;
    storage?: StorageMode;
}
interface DraftField {
    read(): string | undefined;
    accept(data: string): void;
    discard(): void;
}
interface PendingSave {
    accept?(): boolean;
    cancel?(removed?: DraftField): void;
}
interface DraftScope {
    fields: Set<DraftField>;
    pending?: PendingSave;
    resetting?: boolean;
}
interface Settings {
    scope?: DraftScope;
    id: string;
    storage: StorageMode;
    ttl?: Lifetime;
}
export interface RememberProps extends Partial<Omit<Settings, 'id' | 'scope'>>, DraftIdentity {
    id: string;
    children: Child;
    include?: readonly string[];
    scroll?: boolean | string;
}
/** The compiler replaces a component-level let initializer with a scoped cell. */
export declare function remember<T>(_initial: T, _options?: RememberOptions): T;
export declare namespace remember {
    var cell: <T>(cell: Signal<T>, key: string, options?: RememberOptions) => Signal<T>;
}
export interface DraftController {
    /** Capture the values being sent. Call the returned function only after a successful save. */
    beginSave(): () => boolean;
    /** Restore the last accepted values and cancel pending edits on the attached form. */
    discard(): void;
}
/** Own the live fields of the closest Remember boundary. Nested boundaries are independent. */
export declare function useDraft<T>(form?: {
    snapshot(): T;
    markSaved(values: T): void;
    reset(): void;
}): DraftController;
/** Capture primitive local state in the subtree. No mounted view is cached. */
export declare function Remember(props: RememberProps): Child;
export {};
