export interface PageHead {
    title: string;
    description?: string;
    canonical?: string;
    robots?: string;
    lang?: string;
    alternates?: Readonly<Record<string, string>>;
    openGraph?: {
        type?: string;
        title?: string;
        description?: string;
        image?: string;
        imageAlt?: string;
        siteName?: string;
        locale?: string;
    };
    twitter?: {
        card?: 'summary' | 'summary_large_image';
        site?: string;
        title?: string;
        description?: string;
        image?: string;
    };
    jsonLd?: object;
}
/** Text and quoted attribute values, including the XML sitemap. */
export declare function escapeHtml(text: string): string;
export declare function absoluteUrl(value: string, base?: string): string;
/** Produce the same metadata for a static page, a server response and client navigation. */
export declare function renderHead(head: PageHead): string;
/** Resolve metadata from a matched @bingox/router pattern, including its loader data. */
export declare function routeHead<M extends {
    pattern: string | null;
}>(match: M, pages: Readonly<Record<string, PageHead | ((route: M) => PageHead)>>, fallback?: PageHead): PageHead;
