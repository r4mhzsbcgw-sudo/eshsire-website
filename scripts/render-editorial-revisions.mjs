// Mechanical serialization of individually authored records; no generated fallback copy.
import assert from "node:assert/strict";
import {readFile,readdir,writeFile} from "node:fs/promises";
import {isBlogQueueEntryPublishable,beijingToday} from "../src/content/blog/publishing.ts";
import {PRODUCT_INTERESTS} from "../src/lib/inquiries/types.ts";
const path="content/blog/blogQueue.en.json";
const queue=JSON.parse(await readFile(path,"utf8"));
const imageReview=JSON.parse(await readFile("content/blog/revisions/image-review.json","utf8"));
const bySlug=new Map(queue.entries.map(p=>[p.slug,p]));
const revisions=[];
for(const name of (await readdir("content/blog/revisions")).filter(n=>/^en-.*\.json$/.test(n)).sort()){
  revisions.push(...JSON.parse(await readFile("content/blog/revisions/"+name,"utf8")));
}
assert.equal(new Set(revisions.map(r=>r.slug)).size,revisions.length,"Duplicate authored slug");
const protectedState=queue.entries.map(({slug,publishDate,publishGroupDate,status,approvedForPublish,publishSlot,locale})=>({slug,publishDate,publishGroupDate,status,approvedForPublish,publishSlot,locale}));
for(const r of revisions){
  const entry=bySlug.get(r.slug);assert.ok(entry,"Unknown historical slug: "+r.slug);
  const reviewedImage=imageReview.assets[imageReview.articles[r.slug]];
  assert.ok(reviewedImage,r.slug+" requires a deliberate reviewed image assignment");
  const inlineImages=(r.inlineImageKeys??[]).map(key=>{
    const image=imageReview.assets[key];assert.ok(image,r.slug+": missing reviewed inline image "+key);
    return {src:image.src,alt:image.alt,caption:image.caption,position:"after-introduction"};
  });
  assert.ok(inlineImages.length<=2,r.slug+": too many inline images");
  assert.ok(r.intent?.length>=15,r.slug+" missing distinct intent");
  assert.ok(r.targetKeyword&&/SPC|LVT|LVP|flooring|wall panel|ceiling|WPC|PVC/i.test(r.targetKeyword),r.slug+": product-specific target query required");
  assert.ok(r.products?.length&&r.products.every(p=>PRODUCT_INTERESTS.includes(p)),r.slug+": explicit valid product associations required");
  for(const key of ["answer","method","stop","request"])assert.ok(r[key]?.length>=60,r.slug+" missing substantive "+key);
  assert.ok(r.checks?.length>=3,r.slug+" lacks buyer worksheet");
  const title=r.title??entry.title;
  const body=[r.answer,"## "+r.intent,r.method,
    "| Procurement checkpoint | Record to obtain | Decision before ordering |",
    "| --- | --- | --- |",...r.checks.map(row=>"| "+row.join(" | ")+" |"),
    "",r.stop,"## Evidence to request from the factory",r.request].join("\n\n").replace(/\n\n(?=\|)/g,"\n");
  assert.ok(body.length>=1000,r.slug+": insufficient authored answer, not padded");
  Object.assign(entry,{title,targetKeyword:r.targetKeyword,inquiryProducts:r.products,evidenceFigure:r.evidenceFigure,metaTitle:title+" | ESHSIRE",metaDescription:r.summary??r.answer.split(/(?<=\.)\s+/)[0],
    excerpt:r.summary??r.answer.split(/(?<=\.)\s+/)[0],body,
    featuredImage:{src:reviewedImage.src,alt:reviewedImage.alt,caption:reviewedImage.caption},inlineImages,
    faq:r.faqQuestion&&r.faqAnswer?[{question:r.faqQuestion,answer:r.faqAnswer}]:[],
    cta:{...entry.cta,title:"Request the model-specific details",text:"Share the selected model, intended use and delivery destination."},
    internalLinks:[...new Set([...(r.links??[]),...(entry.internalLinks??[]).map(l=>typeof l==="string"?l:l.href)].map(href=>href==="/spc-flooring-wholesale"?"/spc-flooring-for-distributors":href))].filter(href=>{
      const target=bySlug.get(href.replace(/^\/blog\//,""));
      return !target||isBlogQueueEntryPublishable(target,beijingToday());
    }),
    editorialRevision:{issue:25,record:r.slug,review:"awaiting-final-acceptance",method:"separately-authored-answer-and-worksheet"}});
}
assert.deepEqual(queue.entries.map(({slug,publishDate,publishGroupDate,status,approvedForPublish,publishSlot,locale})=>({slug,publishDate,publishGroupDate,status,approvedForPublish,publishSlot,locale})),protectedState);
await writeFile(path,JSON.stringify(queue,null,2)+"\n");
console.log(JSON.stringify({authoredRevisions:revisions.length,queueEntries:queue.entries.length,protectedPublicationState:"UNCHANGED"}));
