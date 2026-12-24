// Checks the built site. Run after `pnpm run build`.
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const app = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, app), "utf8");
const routes = require("../../../api/site-routes.json");
const scheduledPosts = require("../../../api/scheduled-posts.js");
const vercelConfig = JSON.parse(await read("../../vercel.json"));
const SITE = "https://www.edhlandscaping.com";

const titles = new Set();
const descriptions = new Set();
const links = new Set();
for (const route of routes) {
  const html = await read(`dist/public${route === "/" ? "" : route}/index.html`);
  const url = SITE + (route === "/" ? "" : route);
  const [, title] = html.match(/<title[^>]*>([^<]+)<\/title>/) ?? [];
  const [, description] = html.match(/<meta name="description" content="([^"]+)"/) ?? [];
  assert.ok(html.includes(`rel="canonical" href="${url}"`), `Canonical: ${route}`);
  assert.equal((html.match(/<title/g) || []).length, 1, `One title: ${route}`);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `One H1: ${route}`);
  assert.ok(title && !titles.has(title), `Own title: ${route}`);
  assert.ok(description && !descriptions.has(description), `Own description: ${route}`);
  assert.ok(description.length <= 200, `Description length: ${route}`);
  titles.add(title);
  descriptions.add(description);
  assert.ok(!/<meta[^>]+name="robots"[^>]+noindex/.test(html), `Indexable: ${route}`);
  const body = html.slice(html.indexOf('<div id="root">'));
  assert.ok(!/—/.test(body), `No em dashes: ${route}`);
  const data = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)?.[1];
  const types = JSON.parse(data)["@graph"].flatMap((item) => item["@type"]);
  assert.ok(types.includes("LocalBusiness"), `Business data: ${route}`);
  if (/^\/(services|areas)\/./.test(route)) {
    for (const type of ["Service", "FAQPage", "BreadcrumbList"]) {
      assert.ok(types.includes(type), `${type} data: ${route}`);
    }
    assert.ok(body.includes('id="request"'), `Request form: ${route}`);
  }
  for (const [, path] of html.matchAll(/(?:src|href)="(\/[^"?#]*)/g)) links.add(path);
}

const known = new Set([...routes, ...scheduledPosts.map((post) => `/blog/${post.slug}`)]);
for (const path of links) {
  if (known.has(path) || path.startsWith("/api/")) continue;
  await access(fileURLToPath(new URL(`dist/public${path}`, app))).catch(() =>
    assert.fail(`Broken link: ${path}`),
  );
}

const home = await read("dist/public/index.html");
assert.ok(home.includes('class="towns"'), "Towns on the home page");
assert.ok(home.includes("Address of your yard"), "Address box on the home page");
assert.ok(!/weed (killer|control)/i.test(home), "no weed spraying claim");
for (const plan of ["Basic", "Full service", "Total care"]) assert.ok(home.includes(plan), plan);

const sitemap = await read("dist/public/sitemap.xml");
for (const route of routes) assert.ok(sitemap.includes(`<loc>${SITE}${route}</loc>`), `Sitemap: ${route}`);
assert.ok((await read("dist/public/404.html")).includes("noindex"), "404 page is not indexed");
assert.ok((await read("dist/public/admin/index.html")).includes("noindex"), "Admin is not indexed");
const article = await read("dist/public/_article.html");
for (const token of ["TITLE", "SLUG", "EXCERPT", "BODY", "COVER", "PUBLISHED", "DATE", "MINUTES"]) {
  assert.ok(article.includes(`%%${token}%%`), `Article template: ${token}`);
}
assert.ok(
  !vercelConfig.rewrites.some((rule) => rule.destination === "/index.html"),
  "Unknown addresses must not show the homepage",
);

assert.equal(new Set(scheduledPosts.map((post) => post.slug)).size, scheduledPosts.length, "Article slugs");
for (const post of scheduledPosts) {
  assert.ok(post.title.length >= 25 && post.excerpt.length >= 80 && post.body.length >= 1500, post.slug);
  assert.ok(!post.body.includes("—") && !post.excerpt.includes("—"), `No em dashes: ${post.slug}`);
}

console.log(`PASS: ${routes.length} pages, ${links.size} links, article template, 404 page and sitemap.`);
