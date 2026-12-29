import { type Child } from './index.js';
export interface ErrorBoundaryProps {
    children: Child;
    fallback(error: unknown, retry: () => void): Child;
}
/** Isolate a client-rendered branch and give its fallback a fresh mount on retry. */
export declare function ErrorBoundary(props: ErrorBoundaryProps): Child;
