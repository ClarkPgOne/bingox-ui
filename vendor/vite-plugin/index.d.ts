import type { Plugin } from 'vite';
/** Stable major version for the Vite plugin extension surface. */
export declare const BINGO_PLUGIN_API_VERSION: 1;
export interface BingoPluginDiagnostic {
    readonly code: string;
    readonly message: string;
    readonly hint: string;
    readonly filename: string;
    readonly line?: number;
    readonly column?: number;
}
/** Context shared by transform and diagnostic hooks. */
export interface BingoPluginLifecycleContext {
    readonly apiVersion: typeof BINGO_PLUGIN_API_VERSION;
    readonly projectRoot: string;
    readonly command: 'serve' | 'build';
    readonly mode: string;
}
export interface BingoPluginEndContext extends BingoPluginLifecycleContext {
    readonly error: unknown;
}
export interface BingoPluginContext {
    readonly id: string;
    readonly filename: string;
    readonly query: string;
    readonly moduleName: string;
    readonly projectRoot: string;
    readonly command: 'serve' | 'build';
    readonly mode: string;
    readonly ssr: boolean;
    readonly compiled: boolean;
}
/** Read-only information about one successful JSX or TSX transform. */
export interface BingoTransformInfo extends BingoPluginContext {
    readonly source: string;
    readonly code: string;
    readonly map: unknown;
}
/** Callback invoked after a matching source module has compiled successfully. */
export type BingoCompilerHook = (info: BingoTransformInfo) => void;
/** Callback invoked before Vite receives a structured compiler failure. */
export type BingoStartHook = (context: BingoPluginLifecycleContext) => void;
export type BingoEndHook = (context: BingoPluginEndContext) => void;
export type BingoDiagnosticHook = (diagnostic: BingoPluginDiagnostic, context: BingoPluginContext) => void;
export interface BingoPluginOptions {
    automatic?: boolean;
    /** Set to false to keep 1.0 setup snapshots for destructured component props. */
    reactiveProps?: boolean;
    hot?: boolean;
    server?: boolean;
    hydrate?: boolean | ((filename: string) => boolean);
    debug?: boolean | ((filename: string) => boolean);
    /** Fail fast when an integration requires a different hook contract. */
    expectedApiVersion?: number;
    /** Called once per Vite build before the first transform. */
    onStart?: BingoStartHook;
    /** Called once per Vite build after transforms finish. */
    onEnd?: BingoEndHook;
    /** Receive a structured compiler error before Vite formats it. */
    onDiagnostic?: BingoDiagnosticHook;
    /** Observe successful transforms without changing generated output. */
    onTransform?: BingoCompilerHook;
}
export interface BingoPlugin extends Plugin {
    readonly apiVersion: typeof BINGO_PLUGIN_API_VERSION;
}
/** Run before Vite's TS transform. Preserve raw imports for source viewers. */
export default function bingo(options?: BingoPluginOptions): BingoPlugin;
