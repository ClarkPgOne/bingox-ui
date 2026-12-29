import { scopeContext, type Signal } from './index.js';
type DraftFrame = NonNullable<ReturnType<typeof scopeContext>> & {
    remember?(name: string, cell: Signal<unknown>): void;
};
export declare const draftContext: (frame?: DraftFrame | null) => DraftFrame | undefined;
export declare const formTickets: WeakMap<object, (snapshot: object) => boolean>;
export declare const formSaves: WeakMap<object, Set<() => void>>;
export declare function revokeFormSave(form: object): void;
export {};
