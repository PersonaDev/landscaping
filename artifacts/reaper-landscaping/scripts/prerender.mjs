import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const projectDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = resolve(projectDir, "dist/public");
const template = await readFile(resolve(publicDir, "index.html"), "utf8");
const { render, renderArticleTemplate } = await import("../dist/server/entry-server.js");
const routes = require("../../../api/site-routes.json");
const scheduledPosts = require("../../../api/scheduled-posts.js");
const SITE = "https://www.edhlandscaping.com";

// Replacer functions keep "$" in page text from being read as a pattern.
const fill = ({ appHtml, head }) =>
  template.replace("<!--app-head-->", () => head).replace("<!--app-html-->", () => appHtml);

async function write(path, html) {
  const outputPath = resolve(publicDir, path);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html, "utf8");
}

// The article list is written into /blog at build time; the browser refreshes it from the API.
const posts = scheduledPosts
  .filter((post) => new Date(post.publishedAt) <= new Date())
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  .map(({ body: _body, ...card }) => card);

for (const route of routes) {
  if (route === "/blog") globalThis.__EDH_POSTS__ = posts;
  let html = fill(render(route));
  delete globalThis.__EDH_POSTS__;
  if (route === "/blog") {
    const data = JSON.stringify(posts).replaceAll("<", "\\u003c");
    html = html.replace("</head>", () => `<script>window.__EDH_POSTS__=${data}</script>\n  </head>`);
  }
  await write(route === "/" ? "index.html" : `${route.slice(1)}/index.html`, html);
}

await write("404.html", fill(render("/404")));
await write("_article.html", fill(renderArticleTemplate()));
await write(
  "admin/index.html",
  fill({ appHtml: "", head: '<title>Admin</title><meta name="robots" content="noindex, nofollow">' }),
);
await write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    routes.map((route) => `  <url><loc>${SITE}${route === "/" ? "/" : route}</loc></url>\n`).join("") +
    `</urlset>\n`,
);

console.log(`Prerendered ${routes.length} public routes, the article template and the 404 page.`);
