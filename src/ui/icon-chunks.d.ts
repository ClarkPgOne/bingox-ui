// Emitted by scripts/build-icons.mjs. An optional restricted build can
// supply its synchronous lookup instead of the lazy modules.
type Paths = Readonly<Record<string, string>>
export declare const builtinNames: readonly string[]
export declare const iconChunks: readonly (() => Paths | Promise<Paths>)[]
