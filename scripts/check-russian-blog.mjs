#!/usr/bin/env node
import { RECOVERY_START_DAY, recoveryPlan, russianRecoveredPlan } from "../src/content/blog/editorial-recovery.mjs";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readBlogArchives } from "./lib/blog-archives.mjs";
import {
  RUSSIAN_REVIEW_LAUNCH_DATE,
  RUSSIAN_REVIEW_PARAM,
  RUSSIAN_LOW_STOCK_DAYS,
  russianConsecutiveStock,
  russianReleaseAt,
  russianReleasePlan,
  validDay,
} from "../src/content/blog/russian-daily-schedule.mjs";

const read = (name) => JSON.parse(readFileSync(new URL(`../content/blog/${name}.json`, import.meta.url)));
const posts = read("russian-daily");
const { approvedLaunchDate } = read("russian-daily-launch");
const site = "https://www.eshsire.com";
const wordCount = (text) => text.match(/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g)?.length ?? 0;
const restrictedCopy = /пек[иі]н|шаньдун|beijing|shandong|linyi|линьи|山东|临沂|北京|壹曙|yishu|eshsire\s+group|FloorScore|\bSGS\b|\bCE\b/i;
const blocksText = (blocks) => blocks.flatMap((block) => [
  block.text, block.title, block.caption, block.alt, ...(block.items ?? []), ...(block.rows ?? []).flat(),
  ...(block.headers ?? []), ...(block.segments ?? []).map((s) => typeof s === "string" ? s : s.link),
  ...(block.steps ?? []).flatMap(s => [s.label,s.detail]),
]).filter(Boolean).join(" ");

function validatePack() {
  assert.ok(posts.length >= 30, "The first 30 release days must be covered");
  assert.equal(new Set(posts.map((p) => p.slug)).size, posts.length, "duplicate Russian daily slug");
  const collides = new Set([
    "tolshchina-spc-4-5-6-mm-optom", "eir-ili-obychnoe-tisnenie-spc", "sebestoimost-spc-optom-do-sklada",
    ...read("blogQueue.en").entries.map((p) => p.slug),
  ]);
  const lengths = posts.map((p, i) => {
    assert.equal(p.slot, i + 1, `Non-consecutive or duplicate slot: ${p.slug}`);
    assert.match(p.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!collides.has(p.slug), `Existing blog slug: ${p.slug}`);
    assert.ok(["awaiting-approval", "approved"].includes(p.review), `Invalid review flag: ${p.slug}`);
    const content = blocksText(p.blocks);
    const words = wordCount(content);
    assert.ok(words >= 650 && words <= 900, `${p.slug}: ${words} Russian words`);
    const publicCopy = [p.title, p.description, p.imageAlt, content].join(" ");
    assert.doesNotMatch(publicCopy, restrictedCopy);
    assert.match(content, /ESHSIRE/);
    assert.ok(p.blocks.some((b) => b.type === "table" && b.rows.length >= 4), `Missing buyer tool: ${p.slug}`);
    assert.ok(p.blocks.some((b) => b.type === "cta"), `Missing quote CTA: ${p.slug}`);
    assert.ok(existsSync(join("public", p.heroImage)), `Missing photo: ${p.heroImage}`);
    assert.match(p.imageAlt ?? "", /\p{Script=Cyrillic}/u, `Russian image alt required: ${p.slug}`);
    return words;
  });
  if (approvedLaunchDate !== null) {
    assert.ok(validDay(approvedLaunchDate), "approvedLaunchDate must be a real Moscow calendar date");
    assert.ok(posts.slice(0, 30).every((p) => p.review === "approved"),
      "Approve the first 30 articles before activating the initial production schedule");
  }
  console.log(`${posts.length} Russian articles, ${Math.min(...lengths)}–${Math.max(...lengths)} Russian words per article`);
}

function checkClock() {
  const launch = "2026-12-01";
  const first = Date.parse(russianReleaseAt(launch, 1));
  const sample = [{ slot: 1, slug: "a", review: "approved" }, { slot: 2, slug: "b", review: "approved" }, { slot: 3, slug: "c", review: "awaiting-approval" }];
  const due = (now, simulate = false) => russianReleasePlan(sample, launch, now, simulate).filter((p) => p.released).map((p) => p.slug);
  assert.equal(new Date(first).toISOString(), "2026-12-02T06:00:00.000Z");
  assert.deepEqual(due(first - 1), []);
  assert.deepEqual(due(first), ["a"]);
  assert.deepEqual(due(first), ["a"]);
  assert.deepEqual(due(Date.parse(russianReleaseAt(launch, 3))), ["a", "b"]);
  assert.deepEqual(due(Date.parse(russianReleaseAt(launch, 3)), true), ["a", "b", "c"]);
  const gap = russianReleasePlan(sample.concat({slot:4,slug:"d",review:"approved"}), launch, first);
  assert.equal(russianConsecutiveStock(gap, first), 1, "Do not count future posts after an unapproved gap");
}

async function verify(base, asOf) {
  const preview = asOf !== undefined;
  const now = preview ? Date.parse(asOf) : Date.now();
  assert.ok(Number.isFinite(now), "Expected a valid --at ISO timestamp");
  const launch = preview ? RUSSIAN_REVIEW_LAUNCH_DATE : approvedLaunchDate;
  if (!launch) {
    console.log("Production Russian schedule is awaiting editorial approval.");
    return;
  }

  const plan = russianRecoveredPlan(posts, launch, now, preview);
  const remaining = russianConsecutiveStock(plan, now);
  const lowStock = recoveryPlan.length > 0 && now >= Date.parse(RECOVERY_START_DAY+'T06:00:00Z') && remaining < RUSSIAN_LOW_STOCK_DAYS;
  if (process.env.GITHUB_OUTPUT) {
    const { appendFileSync } = await import("node:fs");
    appendFileSync(process.env.GITHUB_OUTPUT, `remaining=${remaining}\nlow_stock=${lowStock}\n`);
  }
  if (lowStock) console.warn(`Russian article inventory is below 7 days: ${remaining} remaining`);
  const request = async (path) => {
    const url = new URL(path, base);
    if (preview) url.searchParams.set(RUSSIAN_REVIEW_PARAM, asOf);
    return fetch(url, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(20_000) });
  };
  const [archive, sitemap] = await Promise.all([readBlogArchives('ru',async path=>{const response=await request(path);assert.equal(response.status,200);return response.text();}), request("/sitemap.xml")]);
  assert.equal(sitemap.status, 200);
  const xml = await sitemap.text();
  const urls = new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)]
    .map((m) => [m[1], m[2]]));
  const slugs = [...archive.articles].map(path=>path.split('/').pop());
  const old = ["tolshchina-spc-4-5-6-mm-optom", "eir-ili-obychnoe-tisnenie-spc", "sebestoimost-spc-optom-do-sklada"];
  for (const slug of old) {
    assert.ok(slugs.includes(slug), `Missing established article: ${slug}`);
    assert.ok(urls.has(`${site}/ru/blog/${slug}`), `Missing established sitemap URL: ${slug}`);
  }
  // The separately approved factory series has its own Beijing-day schedule.
  const factoryToday=new Date(now+8*60*60*1000).toISOString().slice(0,10);
  const factory=JSON.parse(readFileSync('src/content/blog/factory-editorial.json','utf8')).filter(p=>p.date<=factoryToday&&p.editions.ru).map(p=>p.slug);
  const expected=new Set([...old,...plan.filter(p=>p.released).map(p=>p.slug),...factory]);
  assert.deepEqual([...new Set(slugs)].sort(),[...expected].sort());
  const failures = [];
  const pending = plan.slice();
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (pending.length) {
      const p = pending.shift();
      try {
        const path = `/ru/blog/${p.slug}`;
        assert.equal(slugs.includes(p.slug), p.released, `${path} directory timing`);
        assert.equal(urls.has(site + path), p.released, `${path} sitemap timing`);
        if (p.released) assert.equal(Date.parse(urls.get(site + path)), Date.parse(p.at), `${path} sitemap timestamp`);
        const res = await request(path);
        assert.equal(res.status, p.released ? 200 : 404, `${path} HTTP status`);
        if (p.released) {
          const body = await res.text();
          assert.ok(body.includes(`href="${site + path}"`), `${path} self canonical`);
          assert.ok(body.includes(`"datePublished":"${p.at}"`), `${path} structured date`);
          const structured = [...body.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
            .map((m) => m[1]).join("\n");
          assert.doesNotMatch(structured, restrictedCopy, `${path} public schema brand and location`);
          assert.ok([...body.matchAll(/href="(\/ru\/contact\?[^"\s]+)"/g)].some(([,href])=>new URL(href.replaceAll('&amp;','&'),site).searchParams.get('article')===p.slug), `${path} attributed quote CTA`);
          const footer = body.match(/<footer\b[^>]*>(.*?)<\/footer>/s)?.[1] ?? "";
          assert.doesNotMatch(footer, restrictedCopy, `${path} daily footer location and brand`);
          assert.ok(footer.includes("ESHSIRE") && footer.includes('href="mailto:') &&
            footer.includes('href="/ru/contact#quote-form"'), `${path} daily footer contact links`);
          for (const locale of ["zh", "en", "es", "fr", "ar"]) {
            assert.ok(body.includes(`href="/${locale}/blog"`), `${path} missing ${locale} blog fallback`);
          }
        } else {
          await res.body?.cancel();
        }
      } catch (error) { failures.push(error.message); }
    }
  }));
  assert.deepEqual(failures, [], "Russian daily detail/list/sitemap disagreement");
  console.log(`${plan.filter((p) => p.released).length} live, ${remaining} approved future; Russian directory, sitemap and detail routes agree.`);
}

validatePack();
checkClock();
const [base, flag, asOf] = process.argv.slice(2);
if (base) {
  if (flag && (flag !== "--at" || !asOf)) throw new Error("Expected BASE_URL [--at YYYY-MM-DDTHH:mm:ssZ]");
  await verify(base, asOf);
}
