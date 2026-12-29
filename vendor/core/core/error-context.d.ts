/** Structured context passed to server and hydration error observers. */
export type RenderErrorPhase = 'server' | 'hydrate';
export type RenderErrorKind = 'render' | 'cleanup' | 'mismatch';
export interface RenderErrorContext {
    readonly phase: RenderErrorPhase;
    readonly kind: RenderErrorKind;
    readonly error?: unknown;
    /** The hydration host when the phase is `hydrate`. */
    readonly target?: Element;
    /** A mismatch payload when kind is `mismatch`. */
    readonly difference?: unknown;
}
export type RenderErrorHandler = (context: RenderErrorContext) => void;
/** Notify an observer without replacing the rendering error with observer failures. */
export declare function reportRenderError(handler: RenderErrorHandler | undefined, context: RenderErrorContext): void;
