import assert from "node:assert/strict";
const base=new URL(process.argv[2]??"http://127.0.0.1:3300");
const locales=["en","zh","es","fr","ar","ru","de","it","pt","tr","he","id","vi","th","ja","ko"];
const paths=[...locales.map(l=>"/"+l),"/ru/spc-flooring","/ru/lvt-flooring","/ru/wall-panels","/ru/contact","/sitemap.xml","/robots.txt"];
const assets=new Set();
assets.add("/images/home/carousel/homepage-hero-01-factory-display.webp");
for(const path of paths){
  const r=await fetch(new URL(path,base),{signal:AbortSignal.timeout(30000)});
  assert.equal(r.status,200,path);
  const body=await r.text();assert.ok(body.length>50);
  if(!path.endsWith(".xml")&&!path.endsWith(".txt")){
    assert.ok(body.includes("</html>"),"incomplete HTML "+path);
    assert.match(r.headers.get("x-robots-tag")??"",/noindex/,"staging must be noindex");
    for(const m of body.matchAll(/(?:src|href)="([^"]+)"/g))if(m[1].startsWith("/_next/"))assets.add(m[1].replaceAll("&amp;","&"));
  }
  console.log(JSON.stringify({path,status:r.status,bytes:Buffer.byteLength(body)}));
}
for(const path of assets){
  const r=await fetch(new URL(path,base),{signal:AbortSignal.timeout(30000)});
  assert.equal(r.status,200,path);assert.ok((await r.arrayBuffer()).byteLength>0);
}
const r=await fetch(new URL("/api/inquiries",base),{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"});
assert.equal(r.status,503,"staging may not receive inquiries");
const empty=await fetch(new URL("/api/inquiries",base),{method:"POST"});
assert.equal(empty.status,503);
console.log(JSON.stringify({passed:paths.length,localAssets:assets.size,inquiryBlocked:true}));
