import assert from "node:assert/strict";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { PROJECT_SLUGS, LEGACY_PROJECT_SLUG_REDIRECTS } from "../src/content/projects/slugs.ts";
import { APPLICATION_SLUGS } from "../src/config/projectApplications.ts";

// Read-only. Test deployed production or a local build. Do not use preview credentials.
const canonicalOrigin = "https://www.eshsire.com";
const factoryEditions = new Map(JSON.parse(await readFile(new URL("../src/content/blog/factory-editorial.json",import.meta.url),"utf8"))
  .map(entry=>[entry.slug,Object.keys(entry.editions)]));
const buyerEditions = JSON.parse(await readFile(new URL("../src/content/blog/buyer-editions.json", import.meta.url), "utf8"));
const base = new URL(process.argv[2] ?? canonicalOrigin).origin;
const productionBaseline = process.argv.includes("--production-baseline");
const output = process.env.RU_AUDIT_OUTPUT;
const ru = (path) => /^\/ru(?:\/|$)/.test(path);
const check = (condition, description) => { if (!condition) problems.push(description); };
const problems = [];
const jobs = new Map();

function get(path) {
  if (!jobs.has(path)) jobs.set(path, (async () => {
    const response = await fetch(base + path, {
      redirect: "manual", signal: AbortSignal.timeout(25_000),
      headers: { Accept: "text/html, application/xml, text/plain" },
    });
    return {
      status: response.status, location: response.headers.get("location"),
      robots: response.headers.get("x-robots-tag") ?? "",
      html: await response.text(),
    };
  })());
  return jobs.get(path);
}

const verificationPath = "/yandex_c5327cb1c1ee64c2.html";
const [map, robots, token] = await Promise.all(["/sitemap.xml", "/robots.txt", verificationPath].map(get));
assert.equal(map.status, 200, "sitemap");
check(robots.status === 200 && robots.html.includes("Allow: /") &&
  /Sitemap:\s*https:\/\/www\.eshsire\.com\/sitemap\.xml/i.test(robots.html), "robots.txt policy");
check(token.status === 200 && token.html.includes("Verification: c5327cb1c1ee64c2"), "Yandex token is not publicly served");
const tokenHash = (value) => createHash("sha256").update(value.replace(/\r\n/g, "\n").trim()).digest("hex");
const committedToken = await readFile(new URL("../public" + verificationPath, import.meta.url), "utf8");
check(tokenHash(token.html) === tokenHash(committedToken), "Yandex verification file differs from git");
const sitemapUrls = [...map.html.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url));
const sitemapRu = sitemapUrls.filter(({ pathname }) => ru(pathname));
const mapPaths = new Set(sitemapRu.map(({ pathname }) => pathname));
check(sitemapRu.length === mapPaths.size, "Duplicate Russian sitemap URL");
check(sitemapRu.every(({ origin, search, hash }) => origin === canonicalOrigin && !search && !hash), "Noncanonical Russian sitemap URL");
const canonicalPaths = new Set([...mapPaths, "/ru"]);
const nonindexable = new Set(["/ru/privacy", "/ru/cases-image-check", "/ru/project-applications-check", ...PROJECT_SLUGS.map(slug => "/ru/cases/" + slug)]);
const routes = await readdir(new URL("../src/app/[locale]/", import.meta.url), { withFileTypes: true });
for (const dir of routes.filter(dir => dir.isDirectory() && !["applications", "cases", "projects"].includes(dir.name))) {
  try { await readFile(new URL(`../src/app/[locale]/${dir.name}/page.tsx`, import.meta.url)); }
  catch (error) { if (error.code === "ENOENT") continue; throw error; }
  const path = "/ru/" + dir.name;
  if (!nonindexable.has(path) && !(productionBaseline && path === "/ru/lvt-flooring")) canonicalPaths.add(path);
}
canonicalPaths.add("/ru/spc-flooring/specs");
for (const slug of APPLICATION_SLUGS) if (slug !== "mixed-container-spc-wall-panels") canonicalPaths.add("/ru/applications/" + slug);
const redirects = {
  "/ru/applications/mixed-container-spc-wall-panels": [301, "/ru/mixed-container-spc-flooring-wall-panels"],
  ...Object.fromEntries(Object.entries(LEGACY_PROJECT_SLUG_REDIRECTS).flatMap(([old, target]) =>
    ["projects", "cases"].map(group => [`/ru/${group}/${old}`, [308, "/ru/cases/" + target]]))),
};
for (const path of [...nonindexable, ...Object.keys(redirects)]) check(!mapPaths.has(path), path + ": technical/noindex/301/308 URL in sitemap");

function tags(html, selector) {
  return [...html.matchAll(selector)].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)].map(([, key, value]) => [key.toLowerCase(), value])));
}
const meta = (html) => tags(html, /<meta\b[^>]*>/gi);
const links = (html) => tags(html, /<link\b[^>]*>/gi);
const alternates = (html) => links(html).filter(x => x.rel === "alternate" && x.hreflang && x.href);
const noindex = (response) => /\bnoindex\b/i.test(response.robots) ||
  meta(response.html).some(x => /^(robots|yandex|googlebot|yandexbot)$/i.test(x.name ?? "") && /\bnoindex\b/i.test(x.content ?? ""));
const canonical = (html) => links(html).find(x => x.rel === "canonical")?.href;
const title = (html) => html.match(/<title>([^<]+)<\/title>/i)?.[1];
const description = (html) => meta(html).find(x => x.name === "description")?.content;
const inventory = [];
const alternateTests = [];
const linkTargets = new Set();
const inbound = new Set();
const pageSource = new Map();

async function batch(items, task) {
  let index = 0;
  await Promise.all(Array.from({ length: Math.min(8, items.length) }, async () => {
    while (index < items.length) {
      const item = items[index++];
      try { await task(item); }
      catch (error) { problems.push(`${typeof item === "string" ? item : JSON.stringify(item)}: ${error.message}`); }
    }
  }));
}

await batch([...canonicalPaths].sort(), async path => {
  const result = await get(path);
  const h = result.html;
  const h1Count = [...h.matchAll(/<h1\b/gi)].length;
  const lang = h.match(/<html\b[^>]*\slang="([^"]+)"/i)?.[1];
  const value = { path, status: result.status, h1Count, lang, title: title(h), description: description(h), canonical: canonical(h), noindex: noindex(result), sitemap: mapPaths.has(path) };
  inventory.push(value);
  check(result.status === 200 && h1Count === 1 && lang === "ru" && Boolean(value.title?.trim() && value.description?.trim()) &&
    value.canonical === canonicalOrigin + path && !value.noindex && value.sitemap, path + ": invalid indexable page metadata or sitemap membership");
  if (!productionBaseline && path === "/ru/lvt-flooring") {
    const editions = ["en", "zh", "ru", "es", "fr", "ar", "x-default"];
    const variants = alternates(h);
    check(variants.length === editions.length && editions.every(language => {
      const url = canonicalOrigin + "/" + (language === "x-default" ? "en" : language) + "/lvt-flooring";
      return variants.some(link => link.hreflang === language && link.href === url)
        && sitemapUrls.some(item => item.href === url);
    }), "LVT alternates do not match the six published editions");
    const image = canonicalOrigin + "/images/products/lvt/01-lvt-plank-flex-sample.webp";
    for (const key of ["og:image", "twitter:image"]) {
      const values = meta(h).filter(tag => (tag.property ?? tag.name) === key);
      check(values.length === 1 && values[0].content === image, "Unexpected LVT asset for " + key);
    }
    check((await get(new URL(image).pathname)).status === 200, "LVT social image is unavailable");
  }
  if (/^\/ru\/blog\//.test(path)) {
    const slug=path.split("/").at(-1);
    // A factory editorial update may keep the same slug as a previously reviewed
    // buyer edition (e.g. Spanish/French). The update replaces only its own language
    // editions; retain the other native, published versions and verify reciprocity below.
    const factoryLanguages = factoryEditions.get(slug) ?? [];
    const nativeLanguages = factoryLanguages.includes("ru")
      ? [...new Set([...factoryLanguages, ...Object.keys(buyerEditions[slug] ?? {})])]
      : [];
    const editions=nativeLanguages.filter(locale=>sitemapUrls.some(u=>u.href===`${canonicalOrigin}/${locale}/blog/${slug}`));
    const expected=editions.includes("en")?[...editions,"x-default"]:editions;
    const advertised=alternates(h);
    check(advertised.length===expected.length && expected.every(locale=>advertised.some(tag=>tag.hreflang===locale&&tag.href===`${canonicalOrigin}/${locale==="x-default"?"en":locale}/blog/${slug}`)),path+": alternates must reference only real, published editorial editions");
  }
  for (const item of alternates(h)) alternateTests.push([path, item.hreflang, item.href]);
  const anchors = tags(h, /<a\b[^>]*>/gi);
  pageSource.set(path, anchors);
  for (const a of anchors) {
    if (!a.href) continue;
    const url = new URL(a.href, canonicalOrigin + path);
    if (url.origin !== canonicalOrigin || !ru(url.pathname)) continue;
    linkTargets.add(url.pathname);
    if (url.pathname !== path) inbound.add(url.pathname);
  }
});

await batch(alternateTests, async ([source, language, href]) => {
  const url = new URL(href);
  check(url.origin === canonicalOrigin && !url.search && !url.hash, source + ": invalid alternate " + href);
  if (url.origin !== canonicalOrigin) return;
  const target = await get(url.pathname);
  check(target.status === 200 && canonical(target.html) === href && !noindex(target), source + ": nonindexable hreflang target " + href);
  if (language !== "x-default") {
    check(target.html.match(/<html\b[^>]*\slang="([^"]+)"/i)?.[1]?.split("-")[0] === language.split("-")[0], source + ": incorrect alternate language " + href);
  }
  check(alternates(target.html).some(x => x.hreflang === "ru" && x.href === canonicalOrigin + source), source + ": no reciprocal alternate " + href);
});

const technical = [];
await batch([...nonindexable], async path => {
  const result = await get(path);
  const absent = productionBaseline && path === "/ru/privacy";
  technical.push({ path, status: result.status, noindex: noindex(result), canonical: canonical(result.html), h1Count: [...result.html.matchAll(/<h1\b/gi)].length, title: title(result.html), description: description(result.html), lang: result.html.match(/<html\b[^>]*\slang="([^"]+)"/i)?.[1] });
  check(result.status === (absent ? 404 : 200) && (absent || noindex(result)), path + ": technical URL exposure");
});
await batch(Object.entries(redirects), async ([path, [status, target]]) => {
  const result = await get(path);
  const next = result.location && new URL(result.location, base);
  const local = new URL(base).hostname === "127.0.0.1" && next && ["127.0.0.1", "localhost"].includes(next.hostname);
  check(result.status === status && next && (next.origin === base || local) && next.pathname === target && !next.search && !next.hash,
    path + ": old redirect changed (" + result.status + " " + (result.location ?? "no Location") + ")");
});
const redirectLinks = [];
await batch([...linkTargets].filter(path => !canonicalPaths.has(path) && !nonindexable.has(path)), async path => {
  const result = await get(path);
  if (result.status >= 300 && result.status < 400 && result.location) {
    redirectLinks.push([path, result.location]);
    const next = new URL(result.location, canonicalOrigin);
    if (next.origin === canonicalOrigin) check((await get(next.pathname)).status === 200, path + ": broken redirected internal link");
  } else {
    check(result.status === 200, path + ": broken Russian internal link");
    check(result.status !== 200 || noindex(result), path + ": indexable internal URL missing from sitemap");
  }
});
const core = ["/ru/spc-flooring", "/ru/spc-flooring-for-distributors", "/ru/lvt-flooring"];
for (const path of productionBaseline ? core.slice(0, 2) : core) {
  check(inbound.has(path), path + ": no inbound Russian link");
  // Featured product CTA must resolve to the contact page (form may intentionally be disabled).
  check(pageSource.get(path)?.some(x => x.href?.startsWith("/ru/contact") && x.href.includes("#quote-form")), path + ": missing quote CTA");
}
const lvt = await get("/ru/lvt-flooring");
check(lvt.status === (productionBaseline ? 404 : 200), "LVT presence does not match target");
const expected = { base, generatedAt: new Date().toISOString(), sitemapRussian: mapPaths.size, canonicalPages: canonicalPaths.size, alternateEdges: alternateTests.length,
  russianInternalTargets: linkTargets.size, legacyRedirects: Object.keys(redirects).length, redirectLinks, technical: technical.sort((a, b) => a.path.localeCompare(b.path)),
  lvtStatus: lvt.status, yandexVerificationStatus: token.status, verificationHash: tokenHash(token.html),
  inventory: inventory.sort((a, b) => a.path.localeCompare(b.path)), problems };
if (output) await writeFile(output, JSON.stringify(expected, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ ...expected, inventory: undefined, technical: undefined }));
process.exitCode = problems.length ? 1 : 0;
