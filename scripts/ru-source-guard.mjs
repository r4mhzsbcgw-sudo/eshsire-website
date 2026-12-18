import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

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
  const token = (await readFile("/run/ru-vercel/token", "utf8")).trim();
  const team = (await readFile("/run/ru-vercel/team-id", "utf8")).trim();
  assert.ok(token && /^team_[a-zA-Z0-9]+$/.test(team));
  const res = await fetch(`https://api.vercel.com/v13/deployments/${deployment}?teamId=${team}`, {headers:{Authorization:`Bearer ${token}`},redirect:"error",signal:AbortSignal.timeout(20000)});
  assert.equal(res.status,200,"Vercel deployment lookup failed");
  const d=await res.json();
  assert.equal(d.target,"production");
  assert.equal(d.readyState,"READY");
  assert.equal(d.projectId,"prj_kBATIhRsSNgymqeJOmkd6vELsiND");
  assert.equal(d.meta?.githubCommitRef,"main");
  assert.equal(d.meta?.githubOrg,"r4mhzsbcgw-sudo");
  assert.equal(d.meta?.githubRepo,"eshsire-website");
  assert.match(d.meta?.githubCommitSha??"",/^[a-f0-9]{40}$/);
  console.log(JSON.stringify({deployment,sourceCommit:d.meta.githubCommitSha}));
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
