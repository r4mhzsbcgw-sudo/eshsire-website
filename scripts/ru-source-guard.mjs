import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolvePublishedSource } from "./ru-release-proof.mjs";

// Read only. A changed public deployment must be independently resolved before
// building source; a new main commit is not by itself a production release.
const record = JSON.parse(await readFile(process.argv[2], "utf8"));
const request = url => fetch(url, {redirect: "error", signal: AbortSignal.timeout(20000)});
const live = await request("https://www.eshsire.com/ru");
assert.equal(live.status, 200);
const body = await live.text();
const ids = new Set([...(`${live.headers.get("link") ?? ""} ${body}`).matchAll(/[?&]dpl=(dpl_[a-zA-Z0-9]+)/g)].map(m => m[1]));
assert.equal(ids.size, 1, "cannot uniquely identify the global deployment");
const deployment = [...ids][0];
if (process.argv.includes("--resolve")) {
  if (deployment === record.deployment) { console.log(JSON.stringify(record)); process.exit(0); }
  console.log(JSON.stringify(await resolvePublishedSource(deployment,request)));
  process.exit(0);
}
assert.equal(deployment, record.deployment, "global deployment changed; require verified production commit before promoting");

const sitemap = async base => {
  const res = await request(`${base}/sitemap.xml`);
  assert.equal(res.status, 200);
  return [...(await res.text()).matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => {
    const loc = m[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
    const date = m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1] ?? "";
    return {loc, date};
  }).filter(x => /^https:\/\/www\.eshsire\.com\/ru(?:\/|$)/.test(x.loc ?? "")).sort((a,b) => a.loc.localeCompare(b.loc));
};
const [global, mirror] = await Promise.all([sitemap("https://www.eshsire.com"), sitemap("http://127.0.0.1:3397")]);
assert.ok(global.length > 20);
assert.deepEqual(mirror, global, "Russian published sitemap inventory/date drift");
console.log(JSON.stringify({deployment, sourceCommit:record.sourceCommit, russianUrls:global.length, publishedBlogs:global.filter(x=>x.loc.includes("/ru/blog/")).length, status:"same"}));
