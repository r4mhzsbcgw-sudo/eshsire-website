// Read-only HTML audit. Run against a production-mode local build (no network writes).
import assert from "node:assert/strict";
import {readFile, writeFile} from "node:fs/promises";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:3198");
const canonical = "https://www.eshsire.com";
const languages = new Set(["en","zh","es","fr","ar","ru"]);
const request = async path => {
  const r=await fetch(new URL(path,base),{redirect:"manual",signal:AbortSignal.timeout(25000)});
  assert.equal(r.status,200,`${path}: HTTP ${r.status}`);
  return {text:await r.text(),headers:r.headers};
};
const attr=(tag,name)=>tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`,"i"))?.[1];
const tags=(head,tag)=>head.match(new RegExp(`<${tag}\\b[^>]+>`,"gi"))??[];
const xml = (await request("/sitemap.xml")).text;
const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1]);
assert.ok(urls.length>100);
assert.equal(new Set(urls).size,urls.length);
const indexed = new Set(urls);
const robots=(await request("/robots.txt")).text;
assert.match(robots,/^Sitemap:\s*https:\/\/www\.eshsire\.com\/sitemap\.xml\s*$/im);
assert.doesNotMatch(robots,/^Disallow:\s*\/\s*$/im);
const errors=[], titles=new Map(), weakLanguage=[], alternateEdges=[], nonemptyAltWarnings=[];

async function inspect(url) {
  const {pathname,origin}=new URL(url);
  const locale=pathname.split("/")[1];
  assert.equal(origin,canonical);
  assert.ok(languages.has(locale));
  const {text,headers}=await request(pathname);
  const head=text.split("</head>",1)[0];
  const html=text.match(/<html\b[^>]*>/i)?.[0]??"";
  assert.equal(attr(html,"lang")?.split("-")[0],locale,"document language");
  assert.doesNotMatch(headers.get("x-robots-tag")??"",/noindex/i);
  const meta=tags(head,"meta");
  assert.ok(!meta.some(tag=>/^(robots|googlebot|yandex)$/i.test(attr(tag,"name")??"")&&/noindex/i.test(attr(tag,"content")??"")),"meta noindex");
  const links = tags(head,"link");
  assert.deepEqual(links.filter(tag=>attr(tag,"rel")==="canonical").map(tag=>attr(tag,"href")),[url],"canonical");
  const title=head.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  const desc=meta.find(tag=>attr(tag,"name")==="description");
  assert.ok(title&&desc&&attr(desc,"content")?.trim(),"title or description missing");
  const key=locale+":"+title.toLowerCase(); titles.set(key,[...(titles.get(key)??[]),pathname]);
  const script=locale==="ru"?/\p{Script=Cyrillic}/u:locale==="ar"?/\p{Script=Arabic}/u:locale==="zh"?/\p{Script=Han}/u:null;
  if(script&&(!script.test(title)||!script.test(attr(desc,"content")))) weakLanguage.push(pathname);
  for(const tag of links.filter(tag=>attr(tag,"rel")==="alternate"&&attr(tag,"hreflang"))){
    const lang=attr(tag,"hreflang");
    const target=attr(tag,"href");
    assert.ok(indexed.has(target),`hreflang not in sitemap: ${target}`);
    assert.equal(new URL(target).pathname.split("/")[1],lang==="x-default"?"en":lang,"hreflang locale");
    if(lang!=="x-default") alternateEdges.push({from:url,to:target});
  }
  assert.equal((text.match(/<h1[\s>]/gi)??[]).length,1,"expected exactly one H1");
  for(const match of text.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) JSON.parse(match[1]);
  const unlabeled=tags(text,"img").filter(tag=>attr(tag,"alt")===undefined).length;
  if(unlabeled) nonemptyAltWarnings.push({pathname,unlabeled});
}
for(let i=0;i<urls.length;i+=8) await Promise.all(urls.slice(i,i+8).map(async url=>{
  try{await inspect(url)}catch(error){errors.push({url,message:error.message})}
}));
const edges=new Set(alternateEdges.map(e=>e.from+"\n"+e.to));
const nonreciprocal=alternateEdges.filter(e=>!edges.has(e.to+"\n"+e.from));
const duplicates=[...titles.values()].filter(group=>group.length>1);
const report={base:base.href,pages:urls.length,alternateEdges:alternateEdges.length,errors,nonreciprocal,duplicates,weakLanguage,nonemptyAltWarnings};
if(process.argv[3]) await writeFile(process.argv[3],JSON.stringify(report,null,2));
console.log(JSON.stringify({pages:report.pages,alternateEdges:report.alternateEdges,errors:errors.length,nonreciprocal:nonreciprocal.length,duplicateGroups:duplicates.length,weakLanguage:weakLanguage.length,missingAlt:nonemptyAltWarnings.length,examples:errors.slice(0,10)}));
if(errors.length||nonreciprocal.length) process.exitCode=1;
