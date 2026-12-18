// Use the unprotected local production build. Only GET HTML, never send inquiries.
import parser from "next/dist/compiled/node-html-parser/index.js";
import assert from "node:assert/strict";
import { readBlogArchives } from "./lib/blog-archives.mjs";
const site = "https://www.eshsire.com";
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3000");
assert.ok(["localhost","127.0.0.1"].includes(base.hostname));
async function get(path) {
  const response = await fetch(new URL(path, base), { redirect:"manual", signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex/i);
  return response.text();
}
const urls = [...(await get("/sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert.equal(new Set(urls).size,urls.length);
const pages = new Map();
const queue = [...urls];
const locales = ["en","zh","es","fr","ar","ru"];
const articleHeadings = new Set();
const totals = Object.fromEntries(locales.map(l => [l,0]));
await Promise.all(Array.from({length:4},async()=>{
  while (queue.length) {
    const url=queue.shift();
    const {origin,pathname}=new URL(url);
    assert.equal(origin,site);
    const doc=parser.parse(await get(pathname));
    const attr=(sel,key="content")=>doc.querySelector(sel)?.getAttribute(key);
    assert.equal(attr('link[rel="canonical"]',"href"),url,pathname);
    assert.doesNotMatch(attr('meta[name="robots"]') ?? "", /noindex/i,pathname);
    assert.equal(doc.querySelectorAll("h1").length,1,pathname);
    const alternates=doc.querySelectorAll('link[hreflang]').map(el=>[el.getAttribute("hreflang"),el.getAttribute("href")]);
    const links=doc.querySelectorAll("main a[href]").map(el=>el.getAttribute("href"));
    const title=doc.querySelector("title")?.text.trim();
    const description=attr('meta[name="description"]')?.trim();
    assert.ok(title && description,pathname);
    pages.set(url,{title,description,alternates,links});
    const match=pathname.match(/^\/([^/]+)\/blog\/(.+)$/);
    if(!match)continue;
    const lang=match[1];
    totals[lang]++;
    const heading = lang + "/" + doc.querySelector("h1").text.trim().toLowerCase().replace(/\s+/g," ");
    assert.ok(!articleHeadings.has(heading), "Duplicate article heading on " + pathname);
    articleHeadings.add(heading);
    const ld=doc.querySelectorAll('script[type="application/ld+json"]').map(s=>JSON.parse(s.textContent));
    const article=ld.find(o=>o["@type"]==="Article");
    assert.equal(article?.mainEntityOfPage,url,pathname);
    assert.equal(article.inLanguage.split("-")[0],lang,pathname);
    assert.equal(attr('meta[property="og:type"]'),"article",pathname);
    assert.ok(links.includes("https://wa.me/8615313057097") && links.includes("mailto:jason@eshsiregroup.com"),pathname);
    assert.ok(links.some(l=>l.startsWith("/"+lang+"/contact")),pathname);
    const related=links.filter(l=>l.startsWith("/"+lang+"/blog/") && l!==pathname);
    assert.ok(related.length || lang==="ru",pathname);
    for(const link of related)assert.ok(urls.includes(site+link),pathname+" -> "+link);
  }
}));
for(const lang of locales){
  const hub=site+"/"+lang+"/blog";
  assert.ok(totals[lang]>0,hub);
  const archive=await readBlogArchives(lang,get);
  for(const url of urls.filter(u=>u.startsWith(hub+"/")))assert.ok(archive.articles.has(new URL(url).pathname),url);
  for(const [path,html] of archive.pages) {
    const doc=parser.parse(html);
    assert.ok(doc.querySelectorAll("main a[href]").filter(a=>a.getAttribute("href")?.startsWith("/"+lang+"/blog/")).length<=24,path);
    assert.equal(doc.querySelector('link[rel="canonical"]')?.getAttribute("href"),site+path,path);
  }
}
for(const [url,page] of pages)for(const [language,target] of page.alternates){
  assert.ok(pages.has(target),url+" -> "+target);
  if(language==="x-default")continue;
  assert.equal(new URL(target).pathname.split("/")[1],language);
  assert.ok(pages.get(target).alternates.some(([,u])=>u===url),target+" -> "+url);
}
for(const field of ["title","description"])assert.equal(new Set([...pages.values()].map(p=>p[field])).size,pages.size,field);
console.log(JSON.stringify({pages:pages.size,articles:totals,alternates:[...pages.values()].reduce((n,p)=>n+p.alternates.length,0)}));
