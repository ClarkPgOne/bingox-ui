# Documentation URLs and search metadata

The documentation build uses the portable BingoX head module in `vendor/head`. The component package and its runtime dependencies are independent of the documentation build.

## Check the site locally

```sh
npm run build
node scripts/test-seo.mjs
ALL_BROWSERS=1 node scripts/test-seo.mjs
npm run preview
```

The checks require the corresponding Playwright browsers. To check a running local preview against the current build, set `UI_PREVIEW=http://127.0.0.1:4186/` when running the script.

The site generates separate Chinese and English documents from the component and block catalogs. Try `/components/button/` and `/en/components/button/` with scripts disabled. Each page has its own title, description, canonical URL, language alternatives, social metadata and JSON-LD. Component examples and API tables are readable in the initial response. Example links such as `?example=sizes` share the component canonical. The client converts old links such as `#/components/button?example=sizes` when JavaScript is enabled.

## Publish the documentation

Serve the contents of `dist/` at the site root. The production origin is configured in `src/site/seo.ts`. Match the preview behavior in the web server.

- Serve each directory's own index document. Redirect a known slashless URL to the directory URL with HTTP 308, preserving its query.
- Serve `404.html` with HTTP 404 for a missing document. Disable the catch-all rewrite to the home page.
- Serve `/robots.txt` and `/sitemap.xml` from the root. Verify a component, its translation and an unknown URL against the production host after deployment.

The Vite preview middleware runs locally. Static hosts need equivalent status and redirect rules.
