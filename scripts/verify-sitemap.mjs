#!/usr/bin/env node
// Usage: node scripts/verify-sitemap.mjs [baseUrl] [--blog-only] [--audit-window]
import { readFileSync } from "node:fs";
import { beijingToday, isBlogQueueEntryPublishable } from "../src/content/blog/publishing.ts";

const site = "https://www.eshsire.com";
const args = process.argv.slice(2);
const base = args.find((arg) => !arg.startsWith("--")) ?? "http://localhost:3000";
const queue = JSON.parse(readFileSync(new URL("../content/blog/blogQueue.en.json", import.meta.url), "utf8"));
const today = beijingToday();
const duePaths = new Set(queue.entries.filter((post) => isBlogQueueEntryPublishable(post, today))
  .map((post) => `/en/blog/${post.slug}`));
const failures = [];

function request(path) {
  return fetch(new URL(path, base), {
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(30_000),
  });
}

async function readPath(path) {
  const response = await request(path);
  if (response.status !== 200) throw new Error(`${path}: expected HTTP 200, got ${response.status}`);
  return response.text();
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, "i"))?.[1];
}

async function verifyPage(path) {
  const res = await request(path);
  if (res.status !== 200) return `HTTP ${res.status}`;
  if (!res.headers.get("content-type")?.includes("text/html")) return "missing HTML";
  const html = await res.text();
  const links = html.match(/<link\b[^>]+>/gi) ?? [];
  if (duePaths.has(path) && links.some((tag) =>
    attribute(tag, "rel") === "alternate" && attribute(tag, "hreflang") &&
    attribute(tag, "href") !== site + path
  )) return "English-only queue post advertises another language URL";
  const canonicals = links
    .filter((tag) => attribute(tag, "rel") === "canonical").map((tag) => attribute(tag, "href"));
  if (canonicals.length !== 1 || canonicals[0] !== site + path) {
    return `expected self-canonical, got ${canonicals.join(", ") || "none"}`;
  }
  const robots = (html.match(/<meta\b[^>]+>/gi) ?? [])
    .filter((tag) => /^(robots|googlebot|yandex)$/i.test(attribute(tag, "name") ?? ""))
    .map((tag) => attribute(tag, "content"));
  robots.push(res.headers.get("x-robots-tag"));
  if (robots.some((value) => /\b(noindex|none)\b/i.test(value ?? ""))) return "noindex";
  return null;
}

async function main() {
  const [sitemap, blog] = await Promise.all([readPath("/sitemap.xml"), readPath("/en/blog")]);
  if (!sitemap.includes("<urlset")) throw new Error("/sitemap.xml did not return a sitemap");
  const paths = new Set();
  for (const [, loc] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const url = new URL(loc.trim());
    if (url.origin !== site || url.search || url.hash) failures.push(`Invalid sitemap URL: ${loc}`);
    if (paths.has(url.pathname)) failures.push(`Duplicate sitemap URL: ${loc}`);
    if (/\/cases(?:\/|-image-)|\/applications\/mixed-container-spc-wall-panels$/.test(url.pathname)) {
      failures.push(`Non-indexable route in sitemap: ${loc}`);
    }
    paths.add(url.pathname);
  }
  const blogPaths = new Set([...blog.matchAll(/<a\b[^>]*\bhref=["'](\/en\/blog\/[^"'?#/]+)["']/gi)]
    .map((match) => match[1]));
  if (!blogPaths.size) failures.push("No article links in rendered English blog list");

  for (const path of duePaths) {
    if (!blogPaths.has(path)) failures.push(`Approved due article missing from blog list: ${path}`);
  }
  for (const path of blogPaths) {
    if (!paths.has(path)) failures.push(`Live article missing from sitemap: ${path}`);
  }
  for (const path of paths) {
    if (/^\/en\/blog\/[^/]+$/.test(path) && !blogPaths.has(path)) {
      failures.push(`Sitemap article missing from blog list: ${path}`);
    }
  }
  for (const post of queue.entries) {
    const path = `/en/blog/${post.slug}`;
    if (!duePaths.has(path) && (paths.has(path) || blogPaths.has(path))) {
      failures.push(`Unapproved, incomplete, or future queue article is listed: ${path}`);
    }
  }
  if (args.includes("--audit-window")) {
    const auditPosts = queue.entries.filter((post) => post.publishDate >= "2026-11-17" && post.publishDate <= "2026-12-01");
    const present = auditPosts.filter((post) => {
      const path = `/en/blog/${post.slug}`;
      return duePaths.has(path) && blogPaths.has(path) && paths.has(path);
    }).length;
    console.log(`Nov 17–Dec 1 audit window: ${present}/30 due articles listed in both sources`);
    if (auditPosts.length !== 30 || present !== 30) failures.push("Audit window is incomplete");
  }

  const toCheck = [...new Set([...(args.includes("--blog-only") ? [] : paths), ...blogPaths, ...duePaths])];
  const sampleFuture = queue.entries.find((post) => post.publishDate > today && post.approvedForPublish);
  if (sampleFuture) {
    const path = `/en/blog/${sampleFuture.slug}`;
    if ((await request(path)).status !== 404) failures.push(`Future article should return 404: ${path}`);
  }
  let checked = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (checked < toCheck.length) {
      const path = toCheck[checked++];
      try {
        const error = await verifyPage(path);
        if (error) failures.push(`${path}: ${error}`);
      } catch (error) {
        failures.push(`${path}: ${error.message}`);
      }
    }
  }));

  console.log(`${today} (Beijing): ${duePaths.size} due English queue articles, ${blogPaths.size} listed English articles, ${paths.size} sitemap URLs`);
  console.log(`Checked ${toCheck.length} URLs for HTTP 200, self-canonical and indexability against ${base}`);
  for (const failure of failures) console.error(`FAIL ${failure}`);
  if (failures.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
