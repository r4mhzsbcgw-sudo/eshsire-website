// GET-only acceptance ledger. Technical evidence is not indexing or editorial approval.
import { mkdir, writeFile, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import parser from "next/dist/compiled/node-html-parser/index.js";
import { readBlogArchives } from "./lib/blog-archives.mjs";
import { PROJECT_SLUGS, LEGACY_PROJECT_SLUG_REDIRECTS } from "../src/content/projects/slugs.ts";

const base=new URL(process.argv[2]??"http://127.0.0.1:3198");
const out=process.argv[3]??"artifacts/acquisition-25";
if(!["localhost","127.0.0.1"].includes(base.hostname)) throw new Error("Local production build only; no remote mutations");
const site="https://www.eshsire.com", indexed=["en","zh","es","fr","ar","ru"];
const other=["ar","de","he","id","it","ja","ko","pt","th","tr","vi"].filter(l=>!indexed.includes(l));
const sha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
const startedAt=new Date().toISOString();
const read=async path=>{
  const r=await fetch(new URL(path,base),{redirect:"manual",signal:AbortSignal.timeout(30000)});
  if(r.status!==200)throw new Error(path+": HTTP "+r.status);
  return r.text();
};
const sitemap=await read("/sitemap.xml");
const sitemapDates=new Map([...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([,entry])=>[
  new URL(entry.match(/<loc>([^<]+)<\/loc>/)[1]).pathname,entry.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1],
]));
const paths=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
const indexedPaths=new Set(paths), archiveDiscovery=new Set(), archives=[];
for(const locale of indexed){
  const archive=await readBlogArchives(locale,read);
  for(const path of archive.articles)archiveDiscovery.add(path);
  for(const path of archive.pages.keys())if(path.includes("?"))archives.push(path);
}
const commercial=paths.filter(p=>p.startsWith("/en")&&!p.startsWith("/en/blog/")).map(p=>p.slice(3));
const targets=[...new Set([...paths,...archives,...other.flatMap(l=>commercial.map(s=>"/"+l+s))])].sort();
const rows=[],assets=new Map(),linkTargets=new Set(),renderedArticles=[];
const attribute=(doc,selector,key="content")=>doc.querySelector(selector)?.getAttribute(key)??"";
const classify=(text)=>/wall|panel|ceiling|стен|панел|потол|墙|板|panneau|revestimiento|ألواح/i.test(text)?"wall-panels":/\blvt\b|\blvp\b/i.test(text)?"lvt-flooring":/\bspc\b/i.test(text)?"spc-flooring":"manufacturer-procurement";
await mkdir(out,{recursive:true});
async function inspect(path){
  const errors=[],warnings=[];
  const locale=path.split("/")[1], article=/\/blog\/[^/?]+$/.test(path),eligible=indexed.includes(locale);
  const row={url:site+path,actualTestUrl:base.origin+path,sha,locale,type:article?"article":path.includes("/blog")?"archive":"commercial",indexEligibility:eligible,errors,warnings};
  try{
    const response=await fetch(new URL(path,base),{redirect:"manual",signal:AbortSignal.timeout(30000)});
    row.http=response.status;
    if(response.status!==200)throw new Error("HTTP "+response.status);
    const html=await response.text(), doc=parser.parse(html),main=doc.querySelector("main")??doc;
    row.htmlBytes=Buffer.byteLength(html);
    row.title=doc.querySelector("title")?.text.trim()??"";
    row.description=attribute(doc,'meta[name="description"]');
    row.h1=doc.querySelectorAll("h1").map(e=>e.text.trim());
    row.canonical=attribute(doc,'link[rel="canonical"]',"href");
    row.documentLanguage=attribute(doc,"html","lang");
    row.headings=main.querySelectorAll("h2").map(h=>h.text.trim());
    row.primaryIntentCandidate=row.h1.join(" ");
    row.intentApproval="PENDING_QUERY_ACCOUNT_RECONCILIATION";
    row.product=classify(row.h1.join(" "));
    row.buyerStage=article?"research / specification / procurement (review per article)":"supplier evaluation / inquiry";
    const robot=attribute(doc,'meta[name="robots"]')+" "+(response.headers.get("x-robots-tag")??"");
    row.robots=robot.trim();
    if(eligible&&/\bnoindex\b/i.test(robot))errors.push("Eligible route noindex");
    if(!eligible&&!/\bnoindex\b/i.test(robot))errors.push("Incomplete locale must be noindex");
    if(!row.title||!row.description)errors.push("Missing title/description");
    if(row.h1.length!==1)errors.push("Expected one H1");
    if(row.documentLanguage.split("-")[0]!==locale)errors.push("Incorrect document language");
    if(row.canonical!==site+path)errors.push("Not self canonical");
    row.hreflang=doc.querySelectorAll('link[hreflang]').map(l=>({lang:l.getAttribute("hreflang"),url:l.getAttribute("href")}));
    for(const alt of row.hreflang)if(!indexedPaths.has(new URL(alt.url).pathname))errors.push("Unpublished hreflang "+alt.url);
    row.structuredData=[];
    for(const script of doc.querySelectorAll('script[type="application/ld+json"]')){
      try{const object=JSON.parse(script.textContent);row.structuredData.push(object["@type"]);
        if(object["@type"]==="Article"){
          row.publishedAt=object.datePublished;
          row.dateModified=object.dateModified;
          row.sitemapLastmod=sitemapDates.get(path);
          if(Date.parse(row.sitemapLastmod)!==Date.parse(row.dateModified))errors.push("Sitemap lastmod differs from article dateModified");
        }
      }catch{errors.push("Invalid structured JSON")}
    }
    row.links=[...new Set(main.querySelectorAll("a[href]").map(a=>a.getAttribute("href")))];
    row.quoteLinks=row.links.filter(l=>/^\/[^/]+\/contact/.test(l));
    row.productLinks=row.links.filter(l=>/^\/[^/]+\/(spc-flooring|lvt-flooring|wall-panels|mixed-container-spc-flooring-wall-panels|accessories|oem-service)(?:[/?#-]|$)/.test(l));
    for(const link of row.links){
      try{const u=new URL(link,site+path);if(u.origin===site&&!u.pathname.startsWith("/api/")){
        linkTargets.add(u.pathname+(u.pathname.endsWith("/blog")?u.search:""));
      }}catch{errors.push("Invalid link "+link)}
    }
    row.images=main.querySelectorAll("img").map(img=>{
      let src=img.getAttribute("src")??"",alt=img.getAttribute("alt");
      try{const u=new URL(src,site);if(u.pathname==="/_next/image")src=u.searchParams.get("url")??src;}catch{}
      if(alt===undefined)errors.push("Image alt absent "+src);
      if(src.startsWith("/images/"))assets.set(src,null);
      return {src,alt,width:img.getAttribute("width"),height:img.getAttribute("height"),loading:img.getAttribute("loading")};
    });
    // Keep the distinction explicit: path existence is not an image relevance review.
    row.imageRelevance="PENDING_VISUAL_SEMANTIC_REVIEW";
    row.claimEvidence="PENDING_MODEL_DOCUMENT_RECONCILIATION";
    row.actualGoogleStatus="UNVERIFIED_ACCOUNT_REQUIRED";
    row.actualYandexStatus="UNVERIFIED_ACCOUNT_REQUIRED";
    row.owner="ESHSIRE content/SEO approval";
    const body=main.querySelector("article")??main;
    for(const el of body.querySelectorAll("script,style,nav,aside"))el.remove();
    const text=body.text.replace(/\s+/g," ").trim();
    row.visibleChars=text.length;
    row.contentHash=createHash("sha256").update(text).digest("hex");
    row.textExcerpt=text.slice(0,1000);
    if(article){
      // Only authored prose blocks, not reusable site navigation/quote widgets.
      const paragraphs=(body.querySelector('.prose-invert')?.childNodes??[]).filter(n=>n.rawTagName==='p').map(n=>n.text.replace(/\s+/g,' ').trim());
      if(!paragraphs.length)errors.push('Rendered editorial prose missing');
      renderedArticles.push({url:row.url,language:locale,paragraphs});
      row.archiveDiscovered=archiveDiscovery.has(path);
      if(!row.archiveDiscovered)errors.push("Article absent from crawlable directory");
      if(!row.quoteLinks.length||!row.productLinks.length)errors.push("Missing purchase route");
      if(!row.quoteLinks.some(l=>new URL(l,site).searchParams.get("article")===path.split("/").pop()))errors.push("No attributed quote route");
      if(text.length<1800)warnings.push("Short article: editorial depth review, not automatic removal");
    }
    row.technicalStatus=errors.length?"FAIL":"PASS";
    row.editorialStatus="NOT_APPROVED_BY_AUTOMATION";
  }catch(error){errors.push(error.message);row.technicalStatus="FAIL";}
  rows.push(row);
}
for(let i=0;i<targets.length;i+=6)await Promise.all(targets.slice(i,i+6).map(inspect));
const missingAssets=[];
for(const src of assets.keys()){
  try{const info=await stat("public"+decodeURIComponent(src));if(!info.isFile())throw new Error();assets.set(src,info.size);}
  catch{missingAssets.push(src)}
}
const failedLinks=[];
const pendingLinks=[...linkTargets];
for(let i=0;i<pendingLinks.length;i+=8)await Promise.all(pendingLinks.slice(i,i+8).map(async path=>{
  try{
    const r=await fetch(new URL(path,base),{redirect:"follow",signal:AbortSignal.timeout(30000)});
    if(r.status!==200)failedLinks.push({path,status:r.status});
  }catch(error){failedLinks.push({path,error:error.message})}
}));
const duplicates=rows.filter(r=>r.type==="article").filter((r,i,all)=>all.findIndex(o=>o.contentHash===r.contentHash&&o.locale===r.locale)!==i).map(r=>r.url);
const exactRenderedGroups=[],nearRenderedPairs=[];
const normalize=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
for(const language of new Set(renderedArticles.map(r=>r.language))){
  const owners=new Map(),docs=[];
  for(const article of renderedArticles.filter(r=>r.language===language)){
    for(const paragraph of new Set(article.paragraphs.map(normalize).filter(p=>p.length>=90))){
      if(!owners.has(paragraph))owners.set(paragraph,new Set());owners.get(paragraph).add(article.url);
    }
    const tokens=normalize(article.paragraphs.join(' ')).split(/\s+/),shingles=new Set();
    for(let i=0;i<=tokens.length-5;i++)shingles.add(tokens.slice(i,i+5).join(' '));
    docs.push({url:article.url,shingles});
  }
  for(const [paragraph,urls] of owners)if(urls.size>1)exactRenderedGroups.push({language,paragraph,urls:[...urls]});
  for(let i=0;i<docs.length;i++)for(let j=i+1;j<docs.length;j++){
    const a=docs[i],b=docs[j],small=a.shingles.size<b.shingles.size?a.shingles:b.shingles,large=small===a.shingles?b.shingles:a.shingles;
    if(small.size<40)continue;let overlap=0;for(const token of small)if(large.has(token))overlap++;
    const containment=overlap/small.size,jaccard=overlap/(a.shingles.size+b.shingles.size-overlap);
    if(containment>=0.65&&jaccard>=0.35)nearRenderedPairs.push({language,a:a.url,b:b.url,containment,jaccard});
  }
}
await writeFile(out+'/rendered-editorial-overlap.json',JSON.stringify({sha,scope:'All sitemap article prose as rendered, exact and five-word shingles; no navigation or CTA boilerplate; not semantic approval',articles:renderedArticles.length,exactRenderedGroups,nearRenderedPairs},null,2));
// Also account for deliberately excluded internal/legacy routes, not just sitemap pages.
const excluded=[];
for(const locale of [...indexed,...other]){
  excluded.push({path:"/"+locale+"/privacy",status:locale==="ru"?200:404});
  for(const suffix of ["/cases-image-check","/project-applications-check",...PROJECT_SLUGS.map(s=>"/cases/"+s)])excluded.push({path:"/"+locale+suffix,status:200});
  for(const [old,target] of Object.entries(LEGACY_PROJECT_SLUG_REDIRECTS)){
    for(const group of ["projects","cases"])excluded.push({path:"/"+locale+"/"+group+"/"+old,status:308,target:"/"+locale+"/cases/"+target});
  }
}
const technicalRows=[];
for(let i=0;i<excluded.length;i+=8)await Promise.all(excluded.slice(i,i+8).map(async({path,status,target})=>{
  const errors=[];
  const row={url:site+path,actualTestUrl:base.origin+path,sha,locale:path.split("/")[1],type:target?"legacy-redirect":"excluded-technical",indexEligibility:false,expectedStatus:status,errors,warnings:[],actualGoogleStatus:"UNVERIFIED_ACCOUNT_REQUIRED",actualYandexStatus:"UNVERIFIED_ACCOUNT_REQUIRED"};
  try{
    const r=await fetch(new URL(path,base),{redirect:"manual",signal:AbortSignal.timeout(30000)});
    row.http=r.status;
    if(r.status!==status)errors.push("Expected HTTP "+status);
    if(indexedPaths.has(path))errors.push("Excluded route in sitemap");
    if(target){
      row.redirectTarget=new URL(r.headers.get("location")??"",base).pathname;
      if(row.redirectTarget!==target)errors.push("Incorrect redirect target");
    }else{
      const doc=parser.parse(await r.text());
      row.robots=attribute(doc,'meta[name="robots"]')+" "+(r.headers.get("x-robots-tag")??"");
      row.canonical=attribute(doc,'link[rel="canonical"]',"href");
      row.title=doc.querySelector("title")?.text;
      if(!/\bnoindex\b/.test(row.robots))errors.push("Excluded technical route missing noindex");
    }
  }catch(e){errors.push(e.message)}
  row.technicalStatus=errors.length?"FAIL":"PASS";
  technicalRows.push(row);
}));
rows.push(...technicalRows);
const summary={sha,startedAt,completedAt:new Date().toISOString(),environment:"LOCAL_PRODUCTION_BUILD",sitemapUrls:paths.length,checkedUrls:rows.length,technicalAndLegacyRoutes:technicalRows.length,archives:archives.length,articles:rows.filter(r=>r.type==="article").length,failedUrls:rows.filter(r=>r.technicalStatus==="FAIL").map(r=>({url:r.url,errors:r.errors})),assets:assets.size,missingAssets,internalLinks:linkTargets.size,failedLinks,duplicateArticleBodies:duplicates,renderedExactGroups:exactRenderedGroups.length,renderedNearPairs:nearRenderedPairs.length,editorialWarnings:rows.filter(r=>r.warnings.length).map(r=>({url:r.url,warnings:r.warnings})),actualIndexing:"NOT_VERIFIED"};
rows.sort((a,b)=>a.url.localeCompare(b.url));
await writeFile(out+"/url-ledger.json",JSON.stringify({summary,rows},null,2));
const columns=["url","locale","type","http","technicalStatus","title","description","primaryIntentCandidate","product","buyerStage","publishedAt","visibleChars","htmlBytes","canonical","robots","editorialStatus","imageRelevance","claimEvidence","actualGoogleStatus","actualYandexStatus","errors","warnings"];
const cell=value=>'"'+(typeof value==="object"?JSON.stringify(value):String(value??"")).replaceAll('"','""')+'"';
await writeFile(out+"/url-ledger.csv","\uFEFF"+[columns,...rows.map(row=>columns.map(key=>row[key]))].map(row=>row.map(cell).join(",")).join("\r\n"));
await writeFile(out+"/summary.json",JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary));
if(summary.failedUrls.length||missingAssets.length||failedLinks.length||duplicates.length||exactRenderedGroups.length||nearRenderedPairs.length)process.exitCode=1;
