import { type Child, type Signal } from './index.js';
type Binding = Signal<unknown> | [() => unknown, (value: unknown) => void];
type Props = Record<string, string | boolean | (() => unknown) | Binding>;
/** Compiler entry for controls that need more than a scalar property binding. */
export declare function formElement(tag: string | HTMLElement, props: Props, children: Child[], draft?: Set<string>): HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
export interface InputBinding<T> {
    format(value: T): string;
    parse(text: string): T | undefined;
    edit?(value: T): string;
}
export declare function defineBinding<T>(codec: InputBinding<T>): InputBinding<T>;
/** The compiler keeps these options off the DOM and all ordinary scalar bindings on their fast path. */
export declare function smartInput(props: Props, name: string, custom: InputBinding<unknown> | null, server: boolean): Props;
type Field<T> = keyof T & string;
export interface FormState<T> {
    /** Pass as the ref of a single form in the current setup scope. */
    ref(form: HTMLFormElement): void;
    readonly dirty: boolean;
    readonly edited: readonly Field<T>[];
    /** An uncommitted edit or composition. Track a network request separately. */
    readonly pending: boolean;
    readonly valid: boolean;
    readonly errors: Readonly<Partial<Record<Field<T>, string>>>;
    setError(field: Field<T>, message: string): void;
    validate(): boolean;
    snapshot(): Readonly<T>;
    markSaved(snapshot: Readonly<T>): void;
    reset(): void;
}
/** Track flat scalar values with matching control names. A save acknowledges
 * the exact submitted snapshot, never the current contents of a live editor. */
export declare function createForm<T extends {
    [K in keyof T]: string | number | boolean | null | undefined;
}>(read: () => T, restore: (snapshot: T) => void, initial?: NoInfer<T>): FormState<T>;
type ParamValue = number | string | boolean;
type QueryOptions = {
    mode?: 'history' | 'hash';
    push?: boolean;
};
type QueryValue<T> = T extends number ? number : T extends boolean ? boolean : string;
export declare function queryParam<T extends ParamValue>(_name: string, _initial: T, _options?: QueryOptions): QueryValue<T>;
export declare namespace queryParam {
    var cell: typeof queryCell;
}
declare function queryCell<T extends ParamValue>(name: string, initial: T, options?: QueryOptions): Signal<QueryValue<T>>;
export {};
