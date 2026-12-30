import { type PageHead } from './metadata.js';
export * from './metadata.js';
export * from './site.js';
export declare function createHead(initial?: PageHead): {
    provide(): void;
    readonly value: PageHead | undefined;
    render(): string;
};
/** Register inside component setup. A reactive getter can follow route and locale changes. */
export declare function useHead(input: PageHead | (() => PageHead)): void;
