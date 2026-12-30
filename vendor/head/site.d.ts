import { type PageHead } from './metadata.js';
export interface Page {
    /** Site-relative directory URL, e.g. /catalog/green/. */
    path: string;
    head: PageHead;
    /** Trusted rendered HTML, e.g. from renderToString. */
    body: string;
}
export declare function renderDocument(template: string, head: PageHead, body: string): string;
export declare function sitemap(urls: Iterable<string>): string;
export declare function robotsTxt(sitemapUrl: string): string;
/** Expand application data into files without depending on Node, a bundler or a hosting provider. */
export declare function prerender(template: string, base: string, pages: Iterable<Page>): Map<string, string>;
/** Send a real status with server-rendered content, including an unindexable error document. */
export declare function pageResponse(template: string, head: PageHead, body: string, status?: 200 | 404): Response;
export declare function redirect(url: string, status?: 301 | 308): Response;
