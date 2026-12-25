// Self-contained Vercel serverless function — no workspace TypeScript imports
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const { Pool } = require("pg");
const scheduledPosts = require("./scheduled-posts");
const siteRoutes = require("./site-routes.json");
const { lookUpYard } = require("./_yard");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── DB ────────────────────────────────────────────────────────────────────────
const connStr =
  process.env.DATA_DATABASE_URL ||
  process.env.DATA_POSTGRES_URL ||
  process.env.POSTGRES_URL ||
  process.env.DATABASE_URL ||
  process.env.DATA_URL ||
  process.env.DATABASE_URL_UNPOOLED;

let pool;
try {
  if (!connStr) throw new Error("No database connection string is configured");
  pool = new Pool({
    connectionString: connStr,
    ssl: (connStr || "").includes("localhost") ? false : { rejectUnauthorized: false },
    connectionTimeoutMillis: 10000,
  });
  console.log("[db] pool created");
} catch (err) {
  console.error("[db] pool creation failed:", err.message, err.stack);
}

async function ensureSchema() {
  if (!pool) { console.error("[db] ensureSchema skipped — no pool"); return; }
  console.log("[db] running ensureSchema...");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id            SERIAL PRIMARY KEY,
      title         TEXT NOT NULL,
      slug          TEXT NOT NULL UNIQUE,
      excerpt       TEXT NOT NULL DEFAULT '',
      body          TEXT NOT NULL DEFAULT '',
      cover_image_url TEXT,
      published     BOOLEAN NOT NULL DEFAULT false,
      published_at  TIMESTAMP,
      created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at    TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_config (
      key        TEXT PRIMARY KEY,
      value      JSONB NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    `INSERT INTO posts
      (title, slug, excerpt, body, cover_image_url, published, published_at)
     SELECT title, slug, excerpt, body, cover_image_url, true, published_at::timestamp
     FROM jsonb_to_recordset($1::jsonb) AS seed(
       title text, slug text, excerpt text, body text,
       cover_image_url text, published_at text
     )
     ON CONFLICT (slug) DO NOTHING`,
    [
      JSON.stringify(
        scheduledPosts.map((post) => ({
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          body: post.body,
          cover_image_url: post.coverImageUrl,
          published_at: post.publishedAt,
        })),
      ),
    ],
  );
  console.log("[db] schema ready");
}
const schemaReady = ensureSchema();
app.use(async (_req, res, next) => {
  try {
    await schemaReady;
    next();
  } catch (err) {
    console.error("[db] ensureSchema failed:", err.message, err.stack);
    res.status(500).json({ error: "Database setup failed" });
  }
});

// ── Auth ──────────────────────────────────────────────────────────────────────
const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SESSION_COOKIE_NAME = "admin_session";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function signToken() {
  if (!JWT_SECRET) throw new Error("JWT_SECRET is not configured");
  return jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
}

function parseCookies(req) {
  const header = req.headers.cookie;
  if (!header) return {};
  const out = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = decodeURIComponent(v);
  }
  return out;
}

function isHttps(req) {
  if (req.secure) return true;
  const xfp = req.headers["x-forwarded-proto"];
  if (typeof xfp === "string" && xfp.split(",")[0].trim() === "https") return true;
  return false;
}

function setSessionCookie(req, res, token) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${Math.floor(SESSION_MAX_AGE_MS / 1000)}`,
  ];
  if (isHttps(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function clearSessionCookie(req, res) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ];
  if (isHttps(req)) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}

function requireAuth(req, res, next) {
  if (!JWT_SECRET) {
    return res.status(503).json({ error: "Admin authentication is not configured" });
  }
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) {
    // Backward-compat: still accept Bearer token in case anything depends on it
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) {
      try {
        jwt.verify(header.slice(7), JWT_SECRET);
        return next();
      } catch {
        return res.status(401).json({ error: "Invalid or expired token" });
      }
    }
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}

// trust the single Vercel edge proxy so req.secure / req.ip are correct
app.set("trust proxy", 1);

// ── Routes ────────────────────────────────────────────────────────────────────

app.get("/api/healthz", (_req, res) => res.json({ status: "ok" }));

app.post("/api/auth/login", (req, res) => {
  if (!ADMIN_PASSWORD || !JWT_SECRET) {
    return res.status(503).json({ error: "Admin authentication is not configured" });
  }
  const { password } = req.body;
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Invalid password" });
  }
  // 2FA is not yet provisioned in production; if it ever is, this endpoint
  // would also check req.body.code. For now login succeeds with password only.
  setSessionCookie(req, res, signToken());
  res.json({ ok: true });
});

app.get("/api/auth/me", (req, res) => {
  if (!JWT_SECRET) {
    return res.status(503).json({ error: "Admin authentication is not configured" });
  }
  const cookies = parseCookies(req);
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    jwt.verify(token, JWT_SECRET);
    res.json({ ok: true });
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
});

app.post("/api/auth/logout", (req, res) => {
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

// 2FA is not configured in production. Return a stable "disabled" response
// so the admin Security tab renders without errors.
app.get("/api/auth/2fa/status", requireAuth, (_req, res) => {
  res.json({ enabled: false, pending: false, remainingRecoveryCodes: 0 });
});

app.post("/api/auth/2fa/setup", requireAuth, (_req, res) => {
  res.status(501).json({ error: "2FA enrollment is not available on this deployment yet." });
});

app.post("/api/auth/2fa/enable", requireAuth, (_req, res) => {
  res.status(501).json({ error: "2FA enrollment is not available on this deployment yet." });
});

app.post("/api/auth/2fa/disable", requireAuth, (_req, res) => {
  res.status(501).json({ error: "2FA is not enabled on this deployment." });
});

// ── Plan config ──────────────────────────────────────────────────────────────

const DEFAULT_PLAN_CONFIG = {
  frequencies: [
    { label: "Monthly", price: 45, text: "monthly (1x/month)" },
    { label: "Bi-weekly", price: 100, text: "bi-weekly (2x/month)", recommended: true },
  ],
  scopes: [
    { label: "Basic", addon: 0, text: "basic" },
    { label: "Full service", addon: 20, text: "full service" },
    { label: "Total care", addon: 40, text: "total care" },
  ],
  services: [
    { name: "Front/Back Yard Mowing", minScope: 0 },
    { name: "Edging & trimming", minScope: 0 },
    { name: "Driveway blowout", minScope: 0 },
    { name: "Hand weeding", minScope: 0 },
    { name: "Garden bed care", minScope: 1 },
    { name: "Fertilizer", minScope: 1 },
    { name: "Aeration", minScope: 1 },
    { name: "Shrub trimming", minScope: 2 },
    { name: "Monthly sprinkler check", minScope: 2 },
  ],
};

function restoreThreeTierPlan(config) {
  const scopes = Array.isArray(config?.scopes) ? config.scopes : [];
  const isSavedTwoTierPlan =
    scopes.length === 2 &&
    scopes[0]?.label === "Basic" &&
    scopes[1]?.label === "Total care" &&
    Number(scopes[1]?.addon) === 20;

  if (!isSavedTwoTierPlan) return config;

  return {
    ...config,
    scopes: [
      scopes[0],
      { label: "Full service", addon: 20, text: "full service" },
      { ...scopes[1], addon: 40 },
    ],
  };
}

// The business does not spray weed killer. Plans saved before that was corrected still list it.
// Saving the plan in the admin replaces the old list, and this then does nothing.
function withoutWeedKiller(config) {
  const services = Array.isArray(config?.services) ? config.services : [];
  if (!services.some((service) => service?.name === "Weed Killer")) return config;
  return { ...config, services: DEFAULT_PLAN_CONFIG.services };
}

app.get("/api/plan-config", async (_req, res) => {
  if (!pool) return res.json(DEFAULT_PLAN_CONFIG);
  try {
    const { rows } = await pool.query(
      "SELECT value FROM site_config WHERE key = 'plan_config' LIMIT 1"
    );
    const savedConfig = rows[0] ? rows[0].value : DEFAULT_PLAN_CONFIG;
    const config = restoreThreeTierPlan(savedConfig);

    if (config !== savedConfig) {
      await pool.query(
        "UPDATE site_config SET value = $1::jsonb, updated_at = NOW() WHERE key = 'plan_config'",
        [JSON.stringify(config)],
      );
    }

    res.json(withoutWeedKiller(config));
  } catch (err) {
    console.error("[api] GET /api/plan-config error:", err.message);
    res.json(DEFAULT_PLAN_CONFIG);
  }
});

app.put("/api/plan-config", requireAuth, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "No database pool" });
  try {
    const config = req.body;
    if (!config.frequencies || !config.scopes || !config.services) {
      return res.status(400).json({ error: "Missing frequencies, scopes, or services" });
    }
    await pool.query(
      `INSERT INTO site_config (key, value, updated_at)
       VALUES ('plan_config', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(config)]
    );
    res.json({ success: true, config });
  } catch (err) {
    console.error("[api] PUT /api/plan-config error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Public: list published posts
app.get("/api/posts", async (_req, res) => {
  console.log("[api] GET /api/posts — pool exists:", !!pool, "connStr exists:", !!connStr);
  if (!pool) return res.status(500).json({ error: "No database pool — check env vars" });
  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, excerpt, cover_image_url AS "coverImageUrl",
              published_at AS "publishedAt", created_at AS "createdAt"
       FROM posts
       WHERE published = true AND (published_at IS NULL OR published_at <= NOW())
       ORDER BY published_at DESC`
    );
    console.log("[api] GET /api/posts — returned", rows.length, "rows");
    res.json(rows);
  } catch (err) {
    console.error("[api] GET /api/posts error:", err.message, err.stack);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// Admin: list all posts
app.get("/api/posts/all", requireAuth, async (_req, res) => {
  console.log("[api] GET /api/posts/all — pool exists:", !!pool, "connStr exists:", !!connStr);
  if (!pool) return res.status(500).json({ error: "No database pool — check env vars" });
  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, excerpt, body, cover_image_url AS "coverImageUrl",
              published, published_at AS "publishedAt",
              created_at AS "createdAt", updated_at AS "updatedAt"
       FROM posts ORDER BY created_at DESC`
    );
    console.log("[api] GET /api/posts/all — returned", rows.length, "rows");
    res.json(rows);
  } catch (err) {
    console.error("[api] GET /api/posts/all error:", err.message, err.stack);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// Public: single post by slug
app.get("/api/posts/:slug", async (req, res) => {
  if (!pool) return res.status(500).json({ error: "No database pool — check env vars" });
  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, excerpt, body, cover_image_url AS "coverImageUrl",
              published, published_at AS "publishedAt",
              created_at AS "createdAt", updated_at AS "updatedAt"
       FROM posts
       WHERE slug = $1 AND published = true
         AND (published_at IS NULL OR published_at <= NOW())
       LIMIT 1`,
      [req.params.slug]
    );
    if (!rows[0]) return res.status(404).json({ error: "Post not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("[api] GET /api/posts/:slug error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

// Admin: create post
app.post("/api/posts", requireAuth, async (req, res) => {
  console.log("[api] POST /api/posts — body keys:", Object.keys(req.body));
  if (!pool) return res.status(500).json({ error: "No database pool — check env vars" });
  const { title, slug, excerpt, body, coverImageUrl, published, publishedAt } = req.body;
  if (!title || !slug) return res.status(400).json({ error: "Title and slug are required" });
  const requestedPublishDate = parsePublishDate(publishedAt);
  if (published && publishedAt && !requestedPublishDate) {
    return res.status(400).json({ error: "Publish date must be valid" });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO posts (title, slug, excerpt, body, cover_image_url, published, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, title, slug, excerpt, body,
                 cover_image_url AS "coverImageUrl", published,
                 published_at AS "publishedAt",
                 created_at AS "createdAt", updated_at AS "updatedAt"`,
      [title, slug, excerpt || "", body || "", coverImageUrl || null,
       !!published, published ? (requestedPublishDate || new Date()) : null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("[api] POST /api/posts error:", err.message, err.stack);
    if (err.code === "23505") return res.status(409).json({ error: "A post with that slug already exists" });
    res.status(500).json({ error: err.message });
  }
});

// Admin: update post
app.put("/api/posts/:slug", requireAuth, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "No database pool — check env vars" });
  const { title, slug: newSlug, excerpt, body, coverImageUrl, published, publishedAt } = req.body;
  const requestedPublishDate = parsePublishDate(publishedAt);
  if (publishedAt && !requestedPublishDate) {
    return res.status(400).json({ error: "Publish date must be valid" });
  }
  try {
    const { rows: existing } = await pool.query(
      "SELECT * FROM posts WHERE slug = $1 LIMIT 1", [req.params.slug]
    );
    if (!existing[0]) return res.status(404).json({ error: "Post not found" });
    const post = existing[0];
    const nowPublished = published !== undefined ? !!published : post.published;
    const nextPublishedAt = !nowPublished
      ? null
      : requestedPublishDate
        ? requestedPublishDate
        : (!post.published ? new Date() : post.published_at);
    const { rows } = await pool.query(
      `UPDATE posts SET
         title = $1, slug = $2, excerpt = $3, body = $4,
         cover_image_url = $5, published = $6, published_at = $7, updated_at = NOW()
       WHERE slug = $8
       RETURNING id, title, slug, excerpt, body,
                 cover_image_url AS "coverImageUrl", published,
                 published_at AS "publishedAt",
                 created_at AS "createdAt", updated_at AS "updatedAt"`,
      [title ?? post.title, newSlug ?? post.slug, excerpt ?? post.excerpt,
       body ?? post.body, coverImageUrl !== undefined ? coverImageUrl : post.cover_image_url,
       nowPublished, nextPublishedAt, req.params.slug]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error("[api] PUT /api/posts/:slug error:", err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
});

// Admin: delete post
app.delete("/api/posts/:slug", requireAuth, async (req, res) => {
  if (!pool) return res.status(500).json({ error: "No database pool — check env vars" });
  try {
    const { rows } = await pool.query(
      "DELETE FROM posts WHERE slug = $1 RETURNING id", [req.params.slug]
    );
    if (!rows[0]) return res.status(404).json({ error: "Post not found" });
    res.json({ success: true });
  } catch (err) {
    console.error("[api] DELETE /api/posts/:slug error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

function escapeXml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function parsePublishDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

async function publicPostLinks() {
  if (!pool) return [];
  const { rows } = await pool.query(
    `SELECT title, slug, excerpt, published_at AS "publishedAt"
     FROM posts
     WHERE published = true AND (published_at IS NULL OR published_at <= NOW())
     ORDER BY published_at DESC`,
  );
  return rows;
}

app.get("/api/sitemap.xml", async (_req, res) => {
  try {
    const posts = await publicPostLinks();
    const urls = [
      ...siteRoutes.map((route) => `<url><loc>https://www.edhlandscaping.com${route}</loc></url>`),
      ...posts.map((post) =>
        `<url><loc>https://www.edhlandscaping.com/blog/${escapeXml(encodeURIComponent(post.slug))}</loc>` +
        `${post.publishedAt ? `<lastmod>${new Date(post.publishedAt).toISOString()}</lastmod>` : ""}</url>`,
      ),
    ].join("");
    res.type("application/xml").send(
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    );
  } catch (err) {
    console.error("[api] sitemap error:", err.message);
    res.status(500).type("text/plain").send("Unable to build sitemap");
  }
});

app.get("/api/feed.xml", async (_req, res) => {
  try {
    const posts = await publicPostLinks();
    const items = posts.map((post) => {
      const url = `https://www.edhlandscaping.com/blog/${encodeURIComponent(post.slug)}`;
      return `<item><title>${escapeXml(post.title)}</title><link>${url}</link>` +
        `<guid isPermaLink="true">${url}</guid>` +
        `<description>${escapeXml(post.excerpt)}</description>` +
        `${post.publishedAt ? `<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>` : ""}</item>`;
    }).join("");
    res.type("application/rss+xml").send(
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<rss version="2.0"><channel><title>EDH Landscaping Articles</title>` +
      `<link>https://www.edhlandscaping.com/blog</link>` +
      `<description>Local lawn care, landscaping, commercial property, and HOA maintenance guidance.</description>` +
      `<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>${items}</channel></rss>`,
    );
  } catch (err) {
    console.error("[api] feed error:", err.message);
    res.status(500).type("text/plain").send("Unable to build feed");
  }
});

// ── Quote requests ───────────────────────────────────────────────────────────

const LOOKUPS_PER_HOUR = 30;
/** Recent lookups by visitor. Each running copy of the server keeps its own, which is enough here. */
const lookups = new Map();

function tooManyLookups(ip) {
  const hourAgo = Date.now() - 60 * 60 * 1000;
  for (const [key, times] of lookups) if (times.at(-1) < hourAgo) lookups.delete(key);
  const times = (lookups.get(ip) ?? []).filter((time) => time > hourAgo);
  if (times.length >= LOOKUPS_PER_HOUR) return true;
  lookups.set(ip, [...times, Date.now()]);
  return false;
}

// A POST, so the address never ends up in a web address or a server log.
app.post("/api/yard", async (req, res) => {
  const address = typeof req.body?.address === "string" ? req.body.address : "";
  if (tooManyLookups(req.ip || "")) return res.status(429).json({ error: "Too many lookups" });
  res.set("Cache-Control", "no-store");
  try {
    res.json({ yard: await lookUpYard(address) });
  } catch (err) {
    console.error("[yard] lookup failed:", err.message);
    res.status(502).json({ error: "The yard could not be looked up" });
  }
});

// ── Counts ───────────────────────────────────────────────────────────────────
// How many people visit, look up a price, call, text or send a request. Totals per day only:
// nothing about who they are.

const COUNTED = ["visit", "price", "call", "text"];
let countsTable;
function ensureCountsTable() {
  countsTable ??= pool
    .query(
      `CREATE TABLE IF NOT EXISTS site_counts (
         day   DATE NOT NULL DEFAULT CURRENT_DATE,
         step  TEXT NOT NULL,
         total INTEGER NOT NULL DEFAULT 0,
         PRIMARY KEY (day, step)
       )`,
    )
    .catch((err) => {
      countsTable = undefined;
      throw err;
    });
  return countsTable;
}

async function addCount(step) {
  try {
    await ensureCountsTable();
    await pool.query(
      `INSERT INTO site_counts (step, total) VALUES ($1, 1)
       ON CONFLICT (day, step) DO UPDATE SET total = site_counts.total + 1`,
      [step],
    );
  } catch (err) {
    console.error("[counts] not saved:", err.message);
  }
}

/** Totals for the last 30 days, or null when they can't be read. */
async function recentCounts() {
  try {
    await ensureCountsTable();
    const { rows } = await pool.query(
      `SELECT step, SUM(total)::int AS total FROM site_counts
       WHERE day > CURRENT_DATE - 30 GROUP BY step`,
    );
    const totals = Object.fromEntries(rows.map(({ step, total }) => [step, total]));
    return Object.fromEntries([...COUNTED, "sent"].map((step) => [step, totals[step] ?? 0]));
  } catch (err) {
    console.error("[counts] not read:", err.message);
    return null;
  }
}

app.post("/api/count", async (req, res) => {
  if (pool && COUNTED.includes(req.body?.step)) await addCount(req.body.step);
  res.status(204).end();
});

const REQUEST_STATUSES = ["New", "Contacted", "Quoted", "Won", "Lost"];
const REQUESTS_PER_HOUR = 5;

let requestsTable;
function ensureRequestsTable() {
  // Created on first use so a page view never depends on it.
  requestsTable ??= pool
    .query(
      `CREATE TABLE IF NOT EXISTS quote_requests (
         id         SERIAL PRIMARY KEY,
         name       TEXT NOT NULL,
         phone      TEXT NOT NULL,
         email      TEXT NOT NULL DEFAULT '',
         address    TEXT NOT NULL,
         services   JSONB NOT NULL,
         frequency  TEXT NOT NULL DEFAULT '',
         details    TEXT NOT NULL DEFAULT '',
         yard       JSONB,
         contact_by TEXT NOT NULL DEFAULT '',
         page       TEXT NOT NULL DEFAULT '',
         ip_hash    TEXT NOT NULL DEFAULT '',
         status     TEXT NOT NULL DEFAULT 'New',
         notes      TEXT NOT NULL DEFAULT '',
         created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
       )`,
    )
    .catch((err) => {
      requestsTable = undefined;
      throw err;
    });
  return requestsTable;
}

const REQUEST_COLUMNS = `id, name, phone, email, address, services, frequency, details, yard,
  contact_by AS "contactBy", page, status, notes, created_at AS "createdAt"`;

function cleanText(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** What we measured for this address. Only shown to the owner, so a wrong number does no harm. */
function readYard(yard) {
  const size = (value) => (Number.isFinite(value) && value > 0 && value < 1e9 ? Math.round(value) : null);
  const lotSqFt = size(yard?.lotSqFt);
  return lotSqFt && { lotSqFt, greenSqFt: size(yard.greenSqFt) };
}

const yardText = ({ lotSqFt, greenSqFt }) =>
  `${lotSqFt.toLocaleString("en-US")} sq ft lot` +
  (greenSqFt ? `, about ${greenSqFt.toLocaleString("en-US")} sq ft of lawn and plants` : "");

function readRequest(body) {
  const phone = cleanText(body.phone, 30).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  const request = {
    // Only the phone number and the address are needed to answer someone.
    name: cleanText(body.name, 100) || "New customer",
    phone,
    email: cleanText(body.email, 200),
    address: cleanText(body.address, 200),
    services: (Array.isArray(body.services) ? body.services : [])
      .map((service) => cleanText(service, 60))
      .filter(Boolean)
      .slice(0, 12),
    frequency: cleanText(body.frequency, 100),
    details: cleanText(body.details, 1500),
    contactBy: ["call", "text"].includes(body.contactBy) ? body.contactBy : "",
    yard: readYard(body.yard),
    page: cleanText(body.page, 200),
  };
  if (phone.length !== 10) return { error: "Enter a 10-digit phone number" };
  if (request.address.length < 5) return { error: "Enter the address of the yard" };
  if (request.services.length === 0) return { error: "Pick at least one job" };
  if (request.email && !/^\S+@\S+\.\S+$/.test(request.email)) {
    return { error: "Check the email address" };
  }
  return { request };
}

const alertsReady = () => Boolean(process.env.RESEND_API_KEY && process.env.REQUEST_NOTIFY_EMAIL);

/** Emails the owner. The request is already saved, so a failure here is only logged. */
async function sendRequestAlert(request) {
  if (!alertsReady()) return;
  const text = [
    `${request.name} wants a quote.`,
    `Phone: ${request.phone}`,
    "",
    `Jobs: ${request.services.join(", ")}`,
    request.frequency ? `Lawn care plan: ${request.frequency}` : null,
    `Address: ${request.address}`,
    request.yard ? `Yard: ${yardText(request.yard)}` : null,
    request.email ? `Email: ${request.email}` : null,
    request.details ? `Notes: ${request.details}` : null,
    "",
    "See all requests: https://www.edhlandscaping.com/admin",
  ]
    .filter((line) => typeof line === "string")
    .join("\n");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.REQUEST_FROM_EMAIL || "EDH Landscaping <onboarding@resend.dev>",
        to: [process.env.REQUEST_NOTIFY_EMAIL],
        subject: `New request: ${request.services[0]}`,
        text,
        ...(request.email ? { reply_to: request.email } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error("[requests] alert failed with status", response.status);
  } catch (err) {
    console.error("[requests] alert failed:", err.message);
  }
}

app.post("/api/requests", async (req, res) => {
  const body = req.body && typeof req.body === "object" ? req.body : {};
  // Hidden field that people never see. Answer as normal so bots learn nothing.
  if (cleanText(body.website, 200)) return res.status(201).json({ ok: true });
  const { request, error } = readRequest(body);
  if (error) return res.status(400).json({ error });
  if (!pool) return res.status(503).json({ error: "Requests are unavailable right now" });
  try {
    await ensureRequestsTable();
    const ipHash = crypto
      .createHmac("sha256", JWT_SECRET || "edh")
      .update(req.ip || "")
      .digest("hex")
      .slice(0, 32);
    const { rows: recent } = await pool.query(
      `SELECT COUNT(*)::int AS count FROM quote_requests
       WHERE ip_hash = $1 AND created_at > NOW() - INTERVAL '1 hour'`,
      [ipHash],
    );
    if (recent[0].count >= REQUESTS_PER_HOUR) {
      return res.status(429).json({ error: "Too many requests. Please call or text us." });
    }
    await pool.query(
      `INSERT INTO quote_requests
         (name, phone, email, address, services, frequency, details, contact_by, page, ip_hash, yard)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10, $11::jsonb)`,
      [
        request.name,
        request.phone,
        request.email,
        request.address,
        JSON.stringify(request.services),
        request.frequency,
        request.details,
        request.contactBy,
        request.page,
        ipHash,
        request.yard && JSON.stringify(request.yard),
      ],
    );
  } catch (err) {
    console.error("[requests] save failed:", err.message);
    return res.status(500).json({ error: "Your request could not be saved" });
  }
  await Promise.all([sendRequestAlert(request), addCount("sent")]);
  res.status(201).json({ ok: true });
});

app.get("/api/requests", requireAuth, async (_req, res) => {
  if (!pool) return res.status(503).json({ error: "No database" });
  try {
    await ensureRequestsTable();
    const { rows } = await pool.query(
      `SELECT ${REQUEST_COLUMNS} FROM quote_requests ORDER BY created_at DESC LIMIT 500`,
    );
    res.json({ requests: rows, alerts: alertsReady(), counts: await recentCounts() });
  } catch (err) {
    console.error("[requests] list failed:", err.message);
    res.status(500).json({ error: "Requests could not be loaded" });
  }
});

app.patch("/api/requests/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const { status, notes } = req.body || {};
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ error: "Request not found" });
  }
  if (status !== undefined && !REQUEST_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Unknown status" });
  }
  if (!pool) return res.status(503).json({ error: "No database" });
  try {
    await ensureRequestsTable();
    const { rows } = await pool.query(
      `UPDATE quote_requests SET status = COALESCE($1, status), notes = COALESCE($2, notes)
       WHERE id = $3 RETURNING ${REQUEST_COLUMNS}`,
      [status ?? null, typeof notes === "string" ? notes.slice(0, 2000) : null, id],
    );
    if (!rows[0]) return res.status(404).json({ error: "Request not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error("[requests] update failed:", err.message);
    res.status(500).json({ error: "The change could not be saved" });
  }
});

app.delete("/api/requests/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ error: "Request not found" });
  }
  if (!pool) return res.status(503).json({ error: "No database" });
  try {
    await ensureRequestsTable();
    const { rowCount } = await pool.query("DELETE FROM quote_requests WHERE id = $1", [id]);
    if (!rowCount) return res.status(404).json({ error: "Request not found" });
    res.json({ ok: true });
  } catch (err) {
    console.error("[requests] delete failed:", err.message);
    res.status(500).json({ error: "The request could not be deleted" });
  }
});

// ── Article pages ────────────────────────────────────────────────────────────

const PAGES_DIR = path.join(__dirname, "../artifacts/reaper-landscaping/dist/public");
const pageCache = new Map();

/** A built page, from the bundle or, if it isn't there, from this deployment's own files. */
async function builtPage(file) {
  if (pageCache.has(file)) return pageCache.get(file);
  let html;
  try {
    html = fs.readFileSync(path.join(PAGES_DIR, `${file}.html`), "utf8");
  } catch {
    const host =
      process.env.VERCEL_ENV === "production" ? "www.edhlandscaping.com" : process.env.VERCEL_URL;
    if (!host) throw new Error(`Built page ${file} is missing`);
    const response = await fetch(`https://${host}/${file}`, { signal: AbortSignal.timeout(8000) });
    html = await response.text();
    if (!html.includes('id="root"')) throw new Error(`Built page ${file} could not be read`);
  }
  pageCache.set(file, html);
  return html;
}

function articlePage(template, post) {
  const cover = post.coverImageUrl || "/opengraph.jpg";
  const absoluteCover = cover.startsWith("http") ? cover : `https://www.edhlandscaping.com${cover}`;
  const published = post.publishedAt ? new Date(post.publishedAt).toISOString() : "";
  const words = post.body.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  const values = {
    TITLE: post.title,
    SLUG: encodeURIComponent(post.slug),
    EXCERPT: post.excerpt,
    COVER: cover,
    PUBLISHED: published,
    DATE: published
      ? new Date(published).toLocaleDateString("en-US", {
          year: "numeric",
          month: "long",
          day: "numeric",
          timeZone: "America/Los_Angeles",
        })
      : "",
    MINUTES: String(Math.max(1, Math.ceil(words / 220))),
  };
  let html = template;
  if (!post.coverImageUrl) {
    html = html.replace(/<figure class="blog-cover-frame">[\s\S]*?<\/figure>/, "");
  }
  const fill = (text, encode) =>
    text
      .replaceAll("https://www.edhlandscaping.com%%COVER%%", () => encode(absoluteCover))
      .replace(/%%([A-Z]+)%%/g, (token, key) => (key in values ? encode(values[key]) : token));
  const jsonText = (value) => JSON.stringify(value).slice(1, -1).replaceAll("<", "\\u003c");
  // Structured data needs JSON escaping; the rest of the page needs HTML escaping.
  html = html
    .split(/(<script type="application\/ld\+json"[\s\S]*?<\/script>)/)
    .map((part, index) => fill(part, index % 2 ? jsonText : escapeXml))
    .join("");
  const data = JSON.stringify({ ...post, publishedAt: published || null }).replaceAll("<", "\\u003c");
  return html
    .replace("%%BODY%%", () => post.body)
    .replace("</head>", () => `<script>window.__EDH_POST__=${data}</script></head>`);
}

app.get("/blog/:slug", async (req, res) => {
  if (!pool) return res.status(503).type("text/plain").send("Articles are unavailable right now");
  try {
    const { rows } = await pool.query(
      `SELECT id, title, slug, excerpt, body, cover_image_url AS "coverImageUrl",
              published_at AS "publishedAt"
       FROM posts
       WHERE slug = $1 AND published = true
         AND (published_at IS NULL OR published_at <= NOW())
       LIMIT 1`,
      [req.params.slug],
    );
    if (!rows[0]) return res.status(404).type("html").send(await builtPage("404"));
    res
      .set("Cache-Control", "public, max-age=0, s-maxage=300, stale-while-revalidate=3600")
      .type("html")
      .send(articlePage(await builtPage("_article"), rows[0]));
  } catch (err) {
    console.error("[articles] page failed:", err.message);
    res.status(503).type("text/plain").send("The article could not be loaded. Please try again.");
  }
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error("[global error handler]", err.message, err.stack);
  res.status(500).json({ error: err.message });
});

module.exports = app;
