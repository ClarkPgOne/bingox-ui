// packages/head/dist/index.js
import { effect, onCleanup } from "bingox";
import { createContext } from "bingox/components";

// packages/head/dist/metadata.js
var entities = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => entities[char]);
}
function absoluteUrl(value, base) {
  const url = new URL(value, base);
  if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.href.includes("#"))
    throw new Error("BingoX head: expected an HTTP(S) URL without credentials or fragment");
  return url.href;
}
function renderHead(head) {
  if (!head.title.trim())
    throw new Error("BingoX head: missing page title");
  const tags = ["<title>" + escapeHtml(head.title) + "</title>"];
  function meta(name, content) {
    if (!content)
      return;
    const key = name.startsWith("og:") ? "property" : "name";
    tags.push("<meta " + key + '="' + name + '" content="' + escapeHtml(content) + '">');
  }
  meta("description", head.description);
  meta("robots", head.robots);
  const canonical = head.canonical ? absoluteUrl(head.canonical) : void 0;
  if (canonical)
    tags.push('<link rel="canonical" href="' + escapeHtml(canonical) + '">');
  for (const [lang, url] of Object.entries(head.alternates ?? {})) {
    tags.push('<link rel="alternate" hreflang="' + escapeHtml(lang) + '" href="' + escapeHtml(absoluteUrl(url)) + '">');
  }
  const og = head.openGraph;
  const image = (url) => url ? absoluteUrl(url, canonical) : void 0;
  if (og) {
    meta("og:title", og.title ?? head.title);
    meta("og:description", og.description ?? head.description);
    meta("og:type", og.type ?? "website");
    meta("og:url", canonical);
    meta("og:site_name", og.siteName);
    meta("og:locale", og.locale);
    meta("og:image", image(og.image));
    if (og.image)
      meta("og:image:alt", og.imageAlt);
  }
  const twitter = head.twitter;
  if (twitter) {
    meta("twitter:card", twitter.card ?? "summary");
    meta("twitter:site", twitter.site);
    meta("twitter:title", twitter.title ?? og?.title ?? head.title);
    meta("twitter:description", twitter.description ?? og?.description ?? head.description);
    meta("twitter:image", image(twitter.image ?? og?.image));
  }
  if (head.jsonLd) {
    const json = JSON.stringify(head.jsonLd).replace(/</g, "\\u003c");
    tags.push('<script type="application/ld+json" data-bx-head>' + json + "<\/script>");
  }
  return tags.join("\n");
}
function routeHead(match, pages, fallback = { title: "Page not found", robots: "noindex" }) {
  const pattern = match.pattern;
  if (pattern === null || !Object.hasOwn(pages, pattern))
    return fallback;
  const entry = pages[pattern];
  return typeof entry === "function" ? entry(match) : entry;
}

// packages/head/dist/site.js
function renderDocument(template, head, body) {
  const slots = /<!--bx-(head|content)-->/g;
  const markers = template.match(slots);
  if (markers?.join() !== "<!--bx-head-->,<!--bx-content-->")
    throw new Error("BingoX head: expected one head slot before one content slot");
  if (head.lang) {
    const lang = escapeHtml(head.lang);
    template = template.replace(/<html\b[^>]*>/i, (tag) => tag.replace(/\s+lang\s*=\s*("[^"]*"|'[^']*')/i, "").slice(0, -1) + ' lang="' + lang + '">');
  }
  return template.replace(slots, (_, slot) => slot === "head" ? renderHead(head) : body);
}
function sitemap(urls) {
  const entries = new Set(Array.from(urls, (url) => absoluteUrl(url)));
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(entries, (url) => "  <url><loc>" + escapeHtml(url) + "</loc></url>"),
    "</urlset>",
    ""
  ].join("\n");
}
function robotsTxt(sitemapUrl) {
  return "User-agent: *\nAllow: /\n\nSitemap: " + absoluteUrl(sitemapUrl) + "\n";
}
function prerender(template, base, pages) {
  const site = new URL(absoluteUrl(base));
  if (site.href.includes("?") || !site.pathname.endsWith("/"))
    throw new Error("BingoX head: invalid site base");
  const files = /* @__PURE__ */ new Map();
  const urls = [];
  for (const { path, head, body } of pages) {
    if (!/^\/(?:[\p{L}\p{N}_~-][\p{L}\p{N}._~-]*\/)*$/u.test(path))
      throw new Error("BingoX head: invalid directory URL " + path);
    const file = path.slice(1) + "index.html";
    if (files.has(file))
      throw new Error("BingoX head: duplicate page " + path);
    const url = new URL(path.slice(1), site).href;
    const canonical = head.canonical ? absoluteUrl(head.canonical) : url;
    files.set(file, renderDocument(template, { ...head, canonical }, body));
    if (url === canonical && !/\b(noindex|none)\b/i.test(head.robots ?? ""))
      urls.push(url);
  }
  files.set("sitemap.xml", sitemap(urls));
  files.set("robots.txt", robotsTxt(new URL("sitemap.xml", site).href));
  return files;
}
function pageResponse(template, head, body, status = 200) {
  const metadata = status === 404 ? { ...head, robots: "noindex" } : head;
  return new Response(renderDocument(template, metadata, body), {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" }
  });
}
function redirect(url, status = 308) {
  return Response.redirect(absoluteUrl(url), status);
}

// packages/head/dist/index.js
var collect = createContext();
function createHead(initial) {
  let current = initial;
  return {
    provide() {
      collect.provide((page) => {
        current = page;
      });
    },
    get value() {
      return current;
    },
    render() {
      return current ? renderHead(current) : "";
    }
  };
}
var stacks = /* @__PURE__ */ new WeakMap();
var selector = [
  "title",
  'meta[name="description"]',
  'meta[name="robots"]',
  'link[rel="canonical"]',
  'link[rel="alternate"][hreflang]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
  "script[data-bx-head]"
].join(",");
function stack(doc) {
  const original = [...doc.head.querySelectorAll(selector)];
  const lang = doc.documentElement.getAttribute("lang");
  const layers = [];
  let mounted = original;
  function update() {
    const page = layers.at(-1)?.page;
    const language = page?.lang ?? lang;
    let next = original;
    if (page) {
      const template = doc.createElement("template");
      template.innerHTML = renderHead(page);
      next = [...template.content.children];
    }
    for (const tag of mounted)
      tag.remove();
    doc.head.append(...next);
    mounted = next;
    if (language === null)
      doc.documentElement.removeAttribute("lang");
    else
      doc.documentElement.lang = language;
  }
  return { layers, update };
}
function useHead(input) {
  const read = typeof input === "function" ? input : () => input;
  const send = collect.use();
  if (send) {
    send(read());
    return;
  }
  if (typeof document === "undefined")
    return;
  const doc = document;
  const state = stacks.get(doc) ?? stack(doc);
  stacks.set(doc, state);
  const layer = {};
  state.layers.push(layer);
  onCleanup(() => {
    const top = state.layers.at(-1) === layer;
    state.layers.splice(state.layers.indexOf(layer), 1);
    if (!state.layers.length)
      stacks.delete(doc);
    if (top)
      state.update();
  });
  effect(() => {
    layer.page = read();
    if (state.layers.at(-1) === layer)
      state.update();
  });
}
export {
  absoluteUrl,
  createHead,
  escapeHtml,
  pageResponse,
  prerender,
  redirect,
  renderDocument,
  renderHead,
  robotsTxt,
  routeHead,
  sitemap,
  useHead
};
