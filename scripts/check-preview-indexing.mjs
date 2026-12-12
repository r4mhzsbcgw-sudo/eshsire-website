import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const details = ["wpc-wall-panels", "bamboo-charcoal-wall-panels", "spc-wall-panels",
  "pvc-ceiling-panels", "dryback-lvt", "self-adhesive-lvt"];
const pages = ["/", "/en", "/en/spc-flooring", "/ru", "/ru/lvt-flooring", "/en/blog",
  "/en/blog/spc-flooring-wear-layer-guide", "/ru/blog", "/ru/privacy",
  ...details.flatMap(slug => ["en", "ru"].map(locale => `/${locale}/products/${slug}`))];
const paths = [...pages, "/sitemap.xml", "/robots.txt", "/yandex_c5327cb1c1ee64c2.html"];

function hasDirectives(value, ...directives) {
  const tokens = (value ?? "").toLowerCase().split(/[\s,]+/);
  return directives.every(directive => tokens.includes(directive));
}

export function verifyIndexing(responses, preview) {
  for (const path of paths) {
    const { status, text, header } = responses[path];
    assert.equal(status, preview && path.endsWith(".html") ? 404 : 200, path);
    if (preview) assert(hasDirectives(header, "noindex", "nofollow"), path + " X-Robots-Tag");
    else assert(!hasDirectives(header, "noindex") && !hasDirectives(header, "nofollow"), path + " production X-Robots-Tag");
    if (pages.includes(path)) {
      const robots = [...text.matchAll(/<meta\b[^>]*\bname=["']robots["'][^>]*>/gi)]
        .map(([tag]) => tag.match(/\bcontent=["']([^"']*)/i)?.[1]);
      assert.equal(robots.length, 1, path + " robots meta count");
      if (preview) assert(hasDirectives(robots[0], "noindex", "nofollow") && !hasDirectives(robots[0], "index") &&
        !hasDirectives(robots[0], "follow"), path + " robots meta");
      else if (["/en", "/ru", "/en/spc-flooring", "/ru/lvt-flooring"].includes(path))
        assert(hasDirectives(robots[0], "index", "follow"), path + " production robots meta");
    }
    if (path === "/sitemap.xml") assert.match(text, /<urlset\b[\s\S]*<\/urlset>/);
    if (path === "/robots.txt") {
      assert.equal(text.replaceAll("\r\n", "\n").trim(), preview ? "User-agent: *\nDisallow: /" :
        "User-agent: *\nAllow: /\n\nSitemap: https://www.eshsire.com/sitemap.xml");
    }
  }
}

const [mode, input] = process.argv.slice(2);
assert(["preview", "production"].includes(mode) && input, "Usage: check-preview-indexing.mjs preview|production URL|snapshot.json");
const responses = input.startsWith("http") ?
  Object.fromEntries(await Promise.all(paths.map(async path => {
    const response = await fetch(new URL(path, input), { redirect: "manual", signal: AbortSignal.timeout(20000) });
    return [path, { status: response.status, text: await response.text(), header: response.headers.get("x-robots-tag") }];
  }))) : JSON.parse(await readFile(input, "utf8"));
verifyIndexing(responses, mode === "preview");
console.log(`${mode}: ${paths.length} responses, robots meta, X-Robots-Tag and crawler policy passed`);
