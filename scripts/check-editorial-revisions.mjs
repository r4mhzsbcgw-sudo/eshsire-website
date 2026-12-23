import assert from "node:assert/strict";
import {readFile,readdir,mkdir,writeFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
const read=async name=>JSON.parse(await readFile(name,"utf8"));
const base=JSON.parse(execFileSync("git",["show","7461e32:content/blog/blogQueue.en.json"],{encoding:"utf8",maxBuffer:8*1024*1024}));
const queue=await read("content/blog/blogQueue.en.json");
const protectedFields=p=>({slug:p.slug,locale:p.locale,publishDate:p.publishDate,publishGroupDate:p.publishGroupDate,publishSlot:p.publishSlot,status:p.status,approvedForPublish:p.approvedForPublish,isPlaceholder:p.isPlaceholder,dayNumber:p.dayNumber});
assert.deepEqual(queue.entries.map(protectedFields),base.entries.map(protectedFields),"Historical URL/publication state must not change");
const records=[];
for(const file of (await readdir("content/blog/revisions")).filter(n=>/^en-.*\.json$/.test(n)))records.push(...await read("content/blog/revisions/"+file));
const bySlug=new Map(records.map(r=>[r.slug,r])),images=await read("content/blog/revisions/image-review.json");
const rows=[];
for(const p of queue.entries){
  const r=bySlug.get(p.slug);
  if(r){
    assert.ok(p.body.includes(r.answer)&&p.body.includes(r.method)&&p.body.includes(r.stop)&&p.body.includes(r.request),p.slug+": source differs from authored record");
    const image=images.assets[images.articles[p.slug]];
    assert.equal(p.featuredImage.src,image.src,p.slug+": image assignment changed");
    assert.deepEqual((p.inlineImages??[]).map(({src,alt,caption})=>({src,alt,caption})),(r.inlineImageKeys??[]).map(key=>{const {src,alt,caption}=images.assets[key];return {src,alt,caption}}));
    assert.ok(p.body.includes("| Procurement checkpoint |"),p.slug+": worksheet not rendered");
    assert.ok(p.internalLinks.length,p.slug+": missing product path");
    assert.deepEqual(p.inquiryProducts,r.products,p.slug+": product association differs from authored decision");
    assert.equal(p.targetKeyword,r.targetKeyword,p.slug+": target query differs from authored decision");
    assert.deepEqual(p.evidenceFigure,r.evidenceFigure,p.slug+": technical figure differs from authored source");
    for(const item of p.faq)assert.ok(![r.answer,r.method,r.stop,r.request].includes(item.answer),p.slug+": FAQ must not repeat an existing body paragraph");
  }
  const market=/to-usa/.test(p.slug)?"USA":/to-spain/.test(p.slug)?"Spain":/to-colombia/.test(p.slug)?"Colombia":/to-europe/.test(p.slug)?"Europe; country to confirm":/to-africa/.test(p.slug)?"Africa; country to confirm":/middle-east/.test(p.slug)?"Middle East; country to confirm":"No country-specific claim; destination to confirm";
  rows.push({url:"https://www.eshsire.com/en/blog/"+p.slug,slug:p.slug,language:"en",targetMarket:market,
    searchIntent:r?.intent??"PENDING_INDIVIDUAL_REWRITE",queryEvidence:"DRAFT_INTENT_NOT_VERIFIED_ACCOUNT_QUERY",
    products:p.inquiryProducts??[],productReview:r?"EXPLICIT_EDITORIAL_ASSOCIATION":"PENDING_INDIVIDUAL_ASSOCIATION",targetKeyword:p.targetKeyword,independentBuyerQuestion:r?.intent,
    associatedPages:p.internalLinks,hero:p.featuredImage,
    imageEvidence:r?images.assets[images.articles[p.slug]].provenance:"PENDING_VISUAL_REVIEW",
    cta:p.cta,sourceStatus:r?"AUTHORED_AND_SERIALIZATION_CHECKED":"NOT_REWRITTEN",
    renderedAcceptance:"NOT_CONFIRMED_BY_THIS_SOURCE_TEST",modelEvidence:"NO_CERTIFICATION_OR_RESULT_INFERRED",
    publicationDate:p.publishDate,publicationState:"UNCHANGED",
    bodyHash:createHash("sha256").update(p.body).digest("hex")});
}
const dir=process.argv[2]??"artifacts/editorial-25";
const sha=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
await mkdir(dir,{recursive:true});await writeFile(dir+"/english-review-ledger.json",JSON.stringify({sha,authored:records.length,total:rows.length,rows},null,2));
const ru=await read("content/blog/russian-daily.json"),ruRecords=await read("content/blog/revisions/ru-paragraphs.json");
const ruBase=JSON.parse(execFileSync("git",["show","7461e32:content/blog/russian-daily.json"],{encoding:"utf8",maxBuffer:8*1024*1024}));
const ruProtected=p=>{const {blocks,heroImage,imageAlt,heroCaption,editorialRevision,targetKeyword,inquiryProducts,...metadata}=p;return metadata};
assert.deepEqual(ru.map(ruProtected),ruBase.map(ruProtected),"All Russian historical URLs, dates and release fields must remain unchanged");
const ruRows=ru.map(p=>{
  const r=ruRecords.find(r=>r.slot===p.slot);
  if(r)for(const paragraph of r.paragraphs)assert.ok(p.blocks.some(b=>b.type==="p"&&b.text===paragraph),p.slug+": Russian authored paragraph not serialized");
  if(r){assert.equal(p.targetKeyword,r.targetKeyword);assert.deepEqual(p.inquiryProducts,r.products);}
  if(r?.evidenceFigure)assert.deepEqual(p.blocks.find(b=>b.type==='process-diagram'),{type:'process-diagram',...r.evidenceFigure});
  return {url:"https://www.eshsire.com/ru/blog/"+p.slug,language:"ru",slot:p.slot,title:p.title,
    sourceStatus:r?"AUTHORED_AND_SERIALIZATION_CHECKED":"NOT_REWRITTEN",publicationState:"UNCHANGED",
    image:p.heroImage,imageAlt:p.imageAlt,imageEvidence:r?.image?images.assets[r.image].provenance:"PENDING_VISUAL_REVIEW",
    sourceBuyerQuestion:p.title,targetKeyword:p.targetKeyword,products:p.inquiryProducts,queryEvidence:"NOT_VERIFIED_ACCOUNT_QUERY",renderedAcceptance:"NOT_CONFIRMED_BY_THIS_SOURCE_TEST",
    imageRelevance:"REQUIRES_RENDERED_AND_SEMANTIC_REVIEW",claims:"NO_MODEL_CERTIFICATION_INFERRED"};
});
await writeFile(dir+"/russian-review-ledger.json",JSON.stringify({sha,authored:ruRecords.length,total:ru.length,rows:ruRows},null,2));
console.log(JSON.stringify({checkedRecords:records.length,protectedEntries:rows.length,sourceChecks:"PASS",unrevised:rows.length-records.length,scope:"NOT_FULL_EDITORIAL_ACCEPTANCE"}));
