// Post-build check of the static output in out/.
//
// It reads the generated HTML, not the source data, so a page that renders
// the wrong metadata fails here even if the data in src/lib/site.ts is right.
// Any violation exits non-zero, which fails `npm run build` (and the Netlify
// deploy) instead of relying on someone to notice.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const SITE_URL = "https://t-uchida.jp";
const SITE_NAME = "新川拓哉";

const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? decode(m[1]) : null;
}

function metaContent(html, key, value) {
  for (const tag of html.match(/<meta\b[^>]*>/g) ?? []) {
    if (attr(tag, key) === value) return attr(tag, "content");
  }
  return null;
}

/** URL path of an exported HTML file: out/works/index.html -> /works/ */
function urlPath(file) {
  const rel = path.relative(OUT, file).split(path.sep).join("/");
  if (rel === "index.html") return "/";
  if (rel.endsWith("/index.html")) return `/${rel.slice(0, -"index.html".length)}`;
  return `/${rel}`;
}

const pages = walk(OUT)
  .filter((f) => f.endsWith(".html"))
  .map((file) => ({ file, path: urlPath(file), html: readFileSync(file, "utf8") }))
  // Framework artefacts: /404/ and /_not-found/ duplicate 404.html; __forms.html is the form stub.
  .filter((p) => !/^\/(404|_not-found)\//.test(p.path) && p.path !== "/__forms.html");

if (pages.length === 0) fail("out", "no HTML pages found (did the build run?)");

const idsByPath = new Map();
const titles = new Map();
const descriptions = new Map();
const indexable = new Set();

for (const p of pages) {
  const where = p.path;
  const title = decode(p.html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "").trim();
  const description = metaContent(p.html, "name", "description");
  const robots = metaContent(p.html, "name", "robots") ?? "";
  const noindex = /noindex/.test(robots) || p.path === "/404.html";
  const canonical = (p.html.match(/<link\b[^>]*rel="canonical"[^>]*>/) ?? [])[0];
  const ogTitle = metaContent(p.html, "property", "og:title");
  const h1s = (p.html.match(/<h1[\s>]/g) ?? []).length;

  if (!title) fail(where, "empty <title>");
  else if (title === SITE_NAME) fail(where, "<title> is just the site name");
  else if (titles.has(title)) fail(where, `duplicate <title> (also ${titles.get(title)}): ${title}`);
  else titles.set(title, where);

  if (h1s !== 1) fail(where, `expected exactly one <h1>, found ${h1s}`);

  if (!noindex) {
    indexable.add(p.path);
    if (!description) fail(where, "missing meta description");
    else if (descriptions.has(description)) fail(where, `duplicate description (also ${descriptions.get(description)})`);
    else descriptions.set(description, where);

    const href = canonical ? attr(canonical, "href") : null;
    if (href !== SITE_URL + p.path) fail(where, `canonical should be ${SITE_URL + p.path}, got ${href}`);
    if (ogTitle !== title) fail(where, `og:title (${ogTitle}) differs from <title> (${title})`);
  } else if (canonical) {
    fail(where, "noindex page must not declare a canonical");
  }

  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch {
      fail(where, "invalid JSON-LD");
    }
  }

  // No e-mail address may ship in the HTML (the form recipient lives in the Netlify UI).
  const text = p.html.replace(/<script[\s\S]*?<\/script>/g, "");
  const email = text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
  if (email) fail(where, `e-mail address in output: ${email[0]}`);

  idsByPath.set(p.path, new Set([...p.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
}

// Internal links (and #fragments) must point at something that was exported.
for (const p of pages) {
  for (const m of p.html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    const href = decode(m[1]);
    if (/^(https?:|mailto:|tel:)/.test(href)) continue;
    const [rawPath, fragment] = href.split("#");
    const target = rawPath === "" ? p.path : rawPath;
    if (!target.startsWith("/")) {
      fail(p.path, `relative link ${href}`);
      continue;
    }
    if (!target.endsWith("/") && !path.extname(target)) {
      fail(p.path, `link without trailing slash: ${href}`);
      continue;
    }
    const file = path.join(OUT, target.endsWith("/") ? `${target}index.html` : target);
    if (!existsSync(file)) {
      fail(p.path, `broken link ${href}`);
      continue;
    }
    if (fragment && !idsByPath.get(target)?.has(fragment)) fail(p.path, `missing anchor #${fragment} on ${target}`);
  }
}

// sitemap.xml lists exactly the indexable pages.
const sitemapFile = path.join(OUT, "sitemap.xml");
if (!existsSync(sitemapFile)) fail("sitemap.xml", "missing");
else {
  const sitemap = readFileSync(sitemapFile, "utf8");
  const locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE_URL, "")));
  for (const p of indexable) if (!locs.has(p)) fail("sitemap.xml", `missing ${p}`);
  for (const l of locs) if (!indexable.has(l)) fail("sitemap.xml", `lists non-indexable or missing page ${l}`);
  if (/<lastmod>/.test(sitemap)) fail("sitemap.xml", "lastmod should not be the build time");
}

// llms.txt lists every indexable page.
const llmsFile = path.join(OUT, "llms.txt");
if (!existsSync(llmsFile)) fail("llms.txt", "missing");
else {
  const llms = readFileSync(llmsFile, "utf8");
  for (const p of indexable) if (!llms.includes(`(${SITE_URL}${p})`)) fail("llms.txt", `missing ${p}`);
}

// Netlify Forms: every field the live form sends must exist in the detection stub.
const formsFile = path.join(OUT, "__forms.html");
const contact = pages.find((p) => p.path === "/contact/");
if (!existsSync(formsFile)) fail("__forms.html", "missing (Netlify will not detect the form)");
else if (!contact) fail("/contact/", "missing");
else {
  const stub = readFileSync(formsFile, "utf8");
  const stubNames = new Set([...stub.matchAll(/\sname="([^"]+)"/g)].map((m) => m[1]));
  const form = contact.html.match(/<form\b[\s\S]*?<\/form>/)?.[0] ?? "";
  const formName = attr(form.match(/<form\b[^>]*>/)?.[0] ?? "", "name");
  if (!formName || !stubNames.has(formName)) fail("/contact/", `form name "${formName}" not in __forms.html`);
  for (const m of form.matchAll(/<(?:input|select|textarea)\b[^>]*\sname="([^"]+)"/g)) {
    if (!stubNames.has(m[1])) fail("/contact/", `field "${m[1]}" not declared in __forms.html`);
  }
}

if (errors.length) {
  console.error(`\n✖ check-out: ${errors.length} problem(s)\n${errors.map((e) => `  - ${e}`).join("\n")}\n`);
  process.exit(1);
}
console.log(
  `✓ check-out: ${pages.length} pages, ${indexable.size} indexable — titles, descriptions, canonicals, links, sitemap, llms.txt and form OK`,
);
