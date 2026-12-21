import assert from "node:assert/strict";
import {readFile,writeFile} from "node:fs/promises";
import {execFileSync} from "node:child_process";
import {PRODUCT_INTERESTS} from "../src/lib/inquiries/types.ts";
const file="content/blog/russian-daily.json";
const original=JSON.parse(execFileSync("git",["show","7461e32:"+file],{encoding:"utf8",maxBuffer:8*1024*1024}));
const current=JSON.parse(await readFile(file,"utf8"));
const records=JSON.parse(await readFile("content/blog/revisions/ru-paragraphs.json","utf8"));
const images=JSON.parse(await readFile("content/blog/revisions/image-review.json","utf8"));
const baseline=JSON.parse(await readFile("docs/issue-25-content/baseline-7461e32/paragraph-reuse.json","utf8"));
const norm=s=>s.toLowerCase().replace(/\s+/g," ").trim();
const shared=new Set(baseline.russianAll.groups.map(g=>g.paragraph));
const metadata=p=>{const {blocks,heroImage,imageAlt,heroCaption,targetKeyword,inquiryProducts,...rest}=p;delete rest.editorialRevision;return rest};
for(const record of records){
  const source=original.find(p=>p.slot===record.slot);assert.ok(source);
  assert.ok(record.paragraphs.length>=4);
  assert.ok(record.targetKeyword?.length>10 && /SPC|панел/i.test(record.targetKeyword));
  assert.ok(record.products?.length && record.products.every(p=>PRODUCT_INTERESTS.includes(p)));
  const next=[];let inserted=false;
  for(const block of source.blocks){
    if(block.type==="p"&&shared.has(norm(block.text))){
      if(!inserted){next.push(...record.paragraphs.map(text=>({type:"p",text})));inserted=true}
    }else next.push(block);
  }
  assert.ok(inserted,"No baseline duplicated material found in slot "+record.slot);
  if(record.evidenceFigure){
    const at=next.findIndex(b=>b.type==='h2');next.splice(at<0?1:at,0,{type:'process-diagram',...record.evidenceFigure});
  }
  const changed={...source,blocks:next,targetKeyword:record.targetKeyword,inquiryProducts:record.products,editorialRevision:{issue:25,review:"awaiting-final-acceptance",method:"shared-sections-replaced-with-topic-specific-analysis"}};
  if(record.image){
    assert.ok(images.assets[record.image]&&record.imageAlt,"Missing reviewed Russian image");
    changed.heroImage=images.assets[record.image].src;changed.imageAlt=record.imageAlt;
    changed.heroCaption=record.imageAlt;
  }
  assert.deepEqual(metadata(changed),metadata(source));
  current[current.findIndex(p=>p.slot===record.slot)]=changed;
}
await writeFile(file,JSON.stringify(current,null,2)+"\n");
console.log(JSON.stringify({russianRevisions:records.length,slugsAndReleaseMetadata:"UNCHANGED"}));
