import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {APPROVED_SOURCE,FIRST_DAY,LAST_DAY,articleDigest,continuationEntries,continuationApproval,continuationPlan,buildContinuationPlan,getContinuationEntries} from '../src/content/blog/editorial-continuation.mjs';
import {recoveryPlan,addRecoveryDays} from '../src/content/blog/editorial-recovery.mjs';

const read=p=>readFileSync(p,'utf8').replace(/\r\n/g,'\n');
const folder='content/blog/revisions/';
const json=p=>JSON.parse(read(p));
const manifest=json(folder+'jan-feb-2027-manifest.json');
const extension=json(folder+'jan-feb-2027-extension.json');
const supplements=new Map(),bodies=new Map();
for(const file of ['jan-2027-en-development.md','jan-2027-ru-development.md']){
  for(const [,slug,key,body] of read(folder+file).matchAll(/^## ([a-z0-9-]+) \| ([a-z0-9-]+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)){
    assert(!supplements.has(slug));supplements.set(slug,body.replace(/^Изображение:.*$|^Подпись:.*$/gm,'').trim());
  }
}
for(const [,day,section] of read(folder+'jan-2027-review-pack.md').matchAll(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)){
  for(const [,track,slug,title,initial] of section.matchAll(/^### (EN-SPC|EN-WALL|RU) \| ([a-z0-9-]+) \| (.+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)){
    assert(supplements.has(slug));assert(!bodies.has(slug));
    bodies.set(slug,initial.trim()+'\n\n'+supplements.get(slug));
  }
}
assert.equal(bodies.size,42);assert.equal(extension.entries.length,48);
for(const r of extension.entries){assert(!bodies.has(r.slug));bodies.set(r.slug,r.body);}
assert.equal(manifest.entries.length,90);assert.equal(bodies.size,90);
assert.equal(continuationApproval.sourceCommit,APPROVED_SOURCE);
assert.equal(continuationApproval.approvedForPublish,true);
assert.deepEqual(continuationApproval.assetBlobSha,manifest.assetBlobSha);
const fields=['slug','date','track','locale','title','metaTitle','description','keyword','products','imagePath','alt','caption','links','words','proposedPublishAt'];
const compiled=manifest.entries.map(r=>({...Object.fromEntries(fields.map(k=>[k,r[k]])),body:bodies.get(r.slug)}));
assert.deepEqual(continuationEntries,compiled,'Approved body and metadata must be identical');
assert.deepEqual(continuationApproval.articles,compiled.map(r=>({slug:r.slug,sha256:articleDigest(r)})));
const images=new Set();
for(const [i,r] of manifest.entries.entries()){
  if(!images.has(r.image)){
    const buf=readFileSync('public'+r.imagePath);
    assert.equal(createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex'),continuationApproval.assetBlobSha[r.image],r.image);
    images.add(r.image);
  }
  assert.equal(r.date,addRecoveryDays(FIRST_DAY,Math.floor(i/3)));
  assert.equal(r.proposedPublishAt,r.date+(r.locale==='ru'?'T09:00:00+03:00':'T00:00:00+08:00'));
  const words=(bodies.get(r.slug).match(r.locale==='ru'?/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g:/[\p{L}\p{N}]+/gu)??[]).length;
  assert.equal(words,r.words,r.slug);
}
assert.equal(recoveryPlan.at(-1).day,'2027-01-08');
assert.equal(continuationPlan.length,90);
assert.equal(continuationPlan.at(-1).date,LAST_DAY);
for(let i=0;i<30;i++){
  const day=addRecoveryDays(FIRST_DAY,i);
  const en=Date.parse(day+'T00:00:00+08:00'),ru=Date.parse(day+'T09:00:00+03:00');
  assert.equal(getContinuationEntries('en',en-1).length,2*i);
  assert.equal(getContinuationEntries('en',en).length,2*(i+1));
  assert.equal(getContinuationEntries('ru',ru-1).length,i);
  assert.equal(getContinuationEntries('ru',ru).length,i+1);
  assert.equal(getContinuationEntries('ru',en).length,i);
  assert.equal(getContinuationEntries('zh',ru).length,0);
}
assert.equal(getContinuationEntries('en',Date.parse('2027-02-08T00:00:00+08:00')).length,60);
assert.equal(getContinuationEntries('ru',Date.parse('2027-02-08T09:00:00+03:00')).length,30);
const absent={...continuationApproval,approvedForPublish:false};
assert.deepEqual(buildContinuationPlan(compiled,absent,recoveryPlan),[]);
assert.deepEqual(buildContinuationPlan(compiled,continuationApproval,recoveryPlan.slice(0,-1)),[]);
assert.equal(buildContinuationPlan(compiled.map((r,i)=>i===16?{...r,body:r.body+' changed'}:r),continuationApproval,recoveryPlan).length,15);
assert.equal(buildContinuationPlan(compiled,{...continuationApproval,articles:continuationApproval.articles.filter((r,i)=>i!==16)},recoveryPlan).length,15);
assert.equal(buildContinuationPlan(compiled.filter((r,i)=>i!==16),continuationApproval,recoveryPlan).length,15);
assert.deepEqual(buildContinuationPlan([...compiled.slice(0,89),compiled[0]],continuationApproval,recoveryPlan),[]);
console.log('Approved '+APPROVED_SOURCE+': 90 exact body + SEO + image + link records, '+images.size+' asset blobs, 30 boundaries / 60 EN + 30 RU, complete-triad fail-closed and predecessor gate PASS');
