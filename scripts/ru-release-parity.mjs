import assert from "node:assert/strict";
import { createHash } from "node:crypto";

const strict = process.argv.includes("--strict");
const origins = process.argv.slice(2).filter(value => value !== "--strict").map(value => new URL(value));
assert.ok(origins.length === 1 || origins.length === 2, "expected a QA origin and optional read-only comparison origin");
for (const url of origins) assert.ok(url.protocol === "https:" || ["http://127.0.0.1:3396", "http://127.0.0.1:3398"].includes(url.origin));
assert.ok(!strict || origins.length === 2, "strict comparison requires two origins");
const pages = ["/ru", "/ru/spc-flooring", "/ru/spc-flooring-for-distributors", "/ru/lvt-flooring", "/ru/wall-panels", "/ru/contact", "/ru/blog"];
const ads = [pages[3], pages[2], pages[4]];
const utm = "?utm_source=yandex&utm_medium=cpc&utm_campaign=qa_only";
const clean = value => value?.replace(/<!--.*?-->/gs, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() ?? "";
const one = (html, name) => clean(html.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "i"))?.[1]);
const canonicalOf = html => [...html.matchAll(/<link\b[^>]*>/gi)].map(x => x[0]).find(t => /\brel="canonical"/i.test(t))?.match(/\bhref="([^"]+)"/i)?.[1];
const hash = text => createHash("sha256").update(text).digest("hex").slice(0, 16);
// The Russian mirror deliberately has a closed, non-collecting form until legal approval.
const withoutIntake = html => html.replace(/<form\b[^>]*\bdata-inquiry-form(?:="[^"]*")?[^>]*>[\s\S]*?<\/form>/gi, "").replace(/<section\b[^>]*\bdata-ru-intake-closed(?:="[^"]*")?[^>]*>[\s\S]*?<\/section>/gi, "");

async function read(origin, path, qa) {
  const response = await fetch(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(25_000) });
  assert.equal(response.status, 200, `${origin.host}${path}`);
  const html = await response.text();
  const title = one(html, "title"), h1 = one(html, "h1"), canonical = canonicalOf(html);
  const comparable = withoutIntake(html);
  const headings = [...comparable.matchAll(/<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/gi)].map(x => clean(x[1])).filter(Boolean);
  const mainFragment = comparable.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
  const mainText = clean(mainFragment.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ""));
  assert.match(html, /<html\b[^>]+lang="ru"/i, path);
  assert.ok(title && h1 && mainText, path);
  assert.equal((html.match(/<h1\b/gi) ?? []).length, 1, path);
  if (qa) {
    assert.match(response.headers.get("x-robots-tag") ?? "", /\bnoindex\b/);
    assert.doesNotMatch(html, /<script[^>]+src=["']https:\/\/(?:www\.googletagmanager\.com|mc\.yandex\.ru)/i);
  }
  const quote = /href="(?:https:\/\/[^"/]+)?\/ru\/contact(?:[?#][^"]*)?"/i.test(html);
  return {path, title, h1, canonical, quote, contentFingerprint: hash(mainText), headingFingerprint: hash(headings.join("\n"))};
}

const qa = new Map();
for (const path of pages) qa.set(path, await read(origins[0], path, true));
for (const path of ads) {
  const tagged = await read(origins[0], path + utm, true);
  const untagged = qa.get(path);
  assert.ok(tagged.quote, `${path}: missing Russian quotation link`);
  assert.ok(tagged.canonical, `${path}: missing canonical`);
  assert.equal(tagged.canonical, untagged.canonical, `${path}: ad tags changed canonical`);
  assert.equal(tagged.contentFingerprint, untagged.contentFingerprint, `${path}: ad tags changed rendered content`);
}
const comparison = [];
if (origins[1]) for (const path of pages) {
  try {
    const other = await read(origins[1], path, false);
    const same = Object.fromEntries(["title", "h1", "canonical", "contentFingerprint", "headingFingerprint"].map(key => [key, qa.get(path)[key] === other[key]]));
    comparison.push({path, same});
  } catch (error) { comparison.push({path, unavailable: error.message}); }
}
console.log(JSON.stringify({qaOrigin: origins[0].origin, comparedOrigin: origins[1]?.origin, routes: [...qa.values()], adPrep: ads, comparison}, null, 2));
if (strict && comparison.some(item => item.unavailable || Object.values(item.same).includes(false))) process.exitCode = 1;
