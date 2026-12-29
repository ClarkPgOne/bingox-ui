export interface FrameOptions {
    /** Time available per animation frame, in milliseconds. Defaults to 4. */
    budgetMs?: number;
    signal?: AbortSignal;
}
export interface FrameTask {
    /** Stop before the next unit of work. Already committed changes are preserved. */
    cancel(): void;
    readonly done: Promise<'completed' | 'cancelled'>;
}
/** Run bounded synchronous units on animation frames. Disposal cancels unfinished work. */
export declare function scheduleFrames(count: number, work: (index: number) => void, options?: FrameOptions): FrameTask;
