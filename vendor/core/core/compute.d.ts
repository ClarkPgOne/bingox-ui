import { type ReadonlySignal } from '../reactivity/index.js';
export declare function sumBy<T>(_rows: readonly T[], _select: (item: T) => number): number;
export declare namespace sumBy {
    var track: <T>(rows: () => readonly T[], select: (item: T) => number) => ReadonlySignal<number>;
}
export declare function avgBy<T>(_rows: readonly T[], _select: (item: T) => number): number;
export declare namespace avgBy {
    var track: <T>(rows: () => readonly T[], select: (item: T) => number) => ReadonlySignal<number>;
}
export declare function countBy<T>(_rows: readonly T[], _select: (item: T) => boolean): number;
export declare namespace countBy {
    var track: <T>(rows: () => readonly T[], select: (item: T) => boolean) => ReadonlySignal<number>;
}
export declare function groupBy<T, K>(_rows: readonly T[], _select: (item: T) => K): ReadonlyMap<K, readonly T[]>;
export declare namespace groupBy {
    var track: <T, K>(rows: () => readonly T[], select: (item: T) => K) => ReadonlySignal<ReadonlyMap<K, readonly T[]>>;
}
