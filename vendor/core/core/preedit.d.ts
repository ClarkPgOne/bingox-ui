export type Preedits = WeakMap<Element, 'explicit' | 'implicit' | 'abandoned'>;
export declare function preedit(node: Element): "explicit" | "implicit" | "abandoned" | undefined;
export declare function claimPreedits<T>(fields: Preedits, mount: () => T): T;
