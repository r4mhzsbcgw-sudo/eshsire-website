import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const read=p=>readFileSync(resolve(p),'utf8').replace(/\r\n/g,'\n');
const json=p=>JSON.parse(read(p));
const folder='content/blog/revisions/';
const manifest=json(folder+'jan-feb-2027-manifest.json');
const extension=json(folder+'jan-feb-2027-extension.json');
const assets=json(folder+'image-review.json').assets;
assert.equal(manifest.releaseEnabled,false);assert.equal(extension.releaseEnabled,false);
assert.equal(manifest.status,'awaiting-approval');assert.equal(extension.status,'awaiting-approval');
const supplements=new Map(),bodies=new Map(),originalTitles=new Map();
for(const file of ['jan-2027-en-development.md','jan-2027-ru-development.md']) {
  for(const [,slug,key,body] of read(folder+file).matchAll(/^## ([a-z0-9-]+) \| ([a-z0-9-]+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)){
    assert(!supplements.has(slug));supplements.set(slug,{key,body:body.replace(/^Изображение:.*$|^Подпись:.*$/gm,'').trim()});
  }
}
let originalCount=0;
for(const [,day,section] of read(folder+'jan-2027-review-pack.md').matchAll(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)){
  for(const [,track,slug,title,initial] of section.matchAll(/^### (EN-SPC|EN-WALL|RU) \| ([a-z0-9-]+) \| (.+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)){
    assert(supplements.has(slug));assert(!bodies.has(slug));
    bodies.set(slug,initial.trim()+'\n\n'+supplements.get(slug).body);
    originalTitles.set(slug,{track,title,image:supplements.get(slug).key,date:new Date(Date.parse('2027-01-09')+Math.floor(originalCount/3)*86400000).toISOString().slice(0,10)});
    originalCount++;
  }
}
assert.equal(originalCount,42);assert.equal(supplements.size,42);
assert.equal(extension.entries.length,48);
const approvedTitles=[...read(folder+'JAN-FEB-2027-30-DAY-EDITORIAL-PLAN.md').matchAll(/^- \*\*(?:EN-SPC|EN-WALL|RU \([^)]+\)):\*\* \*([^*]+)\*/gm)].map(m=>m[1]);
assert.equal(approvedTitles.length,48);
for(let i=0;i<extension.entries.length;i++){
  const e=extension.entries[i];assert(!bodies.has(e.slug));assert.equal(e.title,approvedTitles[i]);bodies.set(e.slug,e.body);
}
const allowed=new Set([...read('src/lib/inquiries/types.ts').match(/PRODUCT_INTERESTS\s*=\s*\[([\s\S]*?)\]/)[1].matchAll(/"([^"]+)"/g)].map(m=>m[1]));
const buyerProducts=read('src/content/blog/buyer-products.ts');
const productPaths=Object.fromEntries([...buyerProducts.matchAll(/(?:"([a-z-]+)"|(accessories|oem)):\s*"(\/[^"]+)"/g)].map(m=>[m[1]??m[2],m[3]]));
assert(read('src/app/[locale]/contact/page.tsx').includes('getBlogPost(article, locale)'));
assert(read('src/app/[locale]/contact/page.tsx').includes('parseProductInterest(searchParams?.product)'));
assert(read('src/components/pages/ContactContent.tsx').includes('id="quote-form"'));
assert(read('src/components/pages/WallPanelsContent.tsx').includes('"pvc-ceiling"'));
const history=[];
const push=(id,slug,body)=>history.push({id,slug,body:body??''});
const blockText=blocks=>blocks.flatMap(b=>[b.text,b.title,b.caption,...(b.items??[]),...(b.rows??[]).flat(),...(b.headers??[]),...(b.steps??[]).flatMap(x=>[x.label,x.detail]),...(b.segments??[]).map(x=>typeof x==='string'?x:x.link)]).filter(x=>typeof x==='string').join(' ');
for(const p of json('content/blog/blogQueue.en.json').entries)push('queue:'+p.slug,p.slug,p.body);
for(const p of json('content/blog/russian-daily.json'))push('ru:'+p.slug,p.slug,blockText(p.blocks));
for(const p of json('src/content/blog/factory-editorial.json'))for(const [locale,e] of Object.entries(p.editions))push('factory:'+locale+':'+p.slug,p.slug,e.sections.flatMap(s=>[s.heading,...(s.paragraphs??[])]).filter(Boolean).join(' '));
for(const [slug,editions] of Object.entries(json('src/content/blog/buyer-editions.json')))for(const [locale,e] of Object.entries(editions))push('buyer:'+locale+':'+slug,slug,e.join(' '));
const generated=[...read('src/content/blog/generated/active-registry.ts').matchAll(/from "\.\/([^"]+\.en)"/g)].map(m=>'src/content/blog/generated/'+m[1]+'.ts');
for(const path of [...generated,'src/content/blog/choose-reliable-supplier.en.ts','src/content/blog/seven-mistakes.en.ts','src/content/blog/spc-supplier-manufacturer.en.ts']){
  const raw=read(path),p=JSON.parse(raw.slice(raw.indexOf('= {')+2).trim().replace(/;$/,''));
  push('registered:'+p.slug,p.slug,blockText(p.blocks));
}
for(const path of ['src/content/blog/approved-sprint-1.ts','src/content/blog/russian-spc.ts']){
  const raw=read(path),text=[...raw.matchAll(/"(?:\\.|[^"\\])*"/g)].flatMap(m=>{try{return [JSON.parse(m[0])]}catch{return []}}).filter(x=>x.length>=30).join(' ');
  push('manual-source:'+path,'',text);
}
const slugs=new Set(history.map(h=>h.slug));
const exactKnown=read('src/content/blog/slugs.ts');
const phrases=(body,n)=>{const w=body.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];return new Set(w.slice(n-1).map((_,i)=>w.slice(i,i+n).join(' ')))};
const prior=history.map(h=>[h.id,phrases(h.body,8),phrases(h.body,5)]);
const results=[],seen=new Set(),keys=new Set(),titles=new Set(),metaTitles=new Set(),descriptions=new Set(),images=new Set(),products=new Set();
let highest8=0,highest5=0,maxShared8=0,maxShared5=0,linkCount=0;
assert.equal(manifest.entries.length,90);assert.equal(bodies.size,90);
for(const [i,r] of manifest.entries.entries()){
  const {slug,locale,track,date}=r,body=bodies.get(slug);
  assert(body&&body.length>=1000,slug);
  assert(/^[a-z0-9-]{1,100}$/.test(slug)&&!slugs.has(slug)&&!exactKnown.includes('"'+slug+'"')&&!seen.has(slug),slug);seen.add(slug);
  assert.equal(track,['EN-SPC','EN-WALL','RU'][i%3]);assert.equal(locale,track==='RU'?'ru':'en');
  assert.equal(date,new Date(Date.parse('2027-01-09')+Math.floor(i/3)*86400000).toISOString().slice(0,10));
  assert.equal(r.proposedPublishAt,locale==='ru'?date+'T09:00:00+03:00':date+'T00:00:00+08:00');
  assert.equal(r.status,'awaiting-approval');assert.equal(r.approvedForPublish,false);
  if(i<42){const o=originalTitles.get(slug);assert(o);for(const k of ['title','track','image','date'])assert.equal(r[k],o[k],slug+' '+k);assert.equal(r.source,'existing42');}
  else{const e=extension.entries[i-42];for(const k of ['title','track','slug','date'])assert.equal(r[k],e[k]);assert.equal(r.source,'extension48');}
  for(const [value,set] of [[r.title,titles],[r.metaTitle,metaTitles],[r.keyword,keys],[r.description,descriptions]]){assert(value.trim()&&!set.has(value.toLowerCase()),slug);set.add(value.toLowerCase());}
  assert(r.metaTitle.length>=30&&r.metaTitle.length<=70);assert(r.description.length>=90&&r.description.length<=160);
  assert(r.summaryZh&&/[\u4e00-\u9fff]/.test(r.summaryZh));
  const words=(body.match(locale==='ru'?/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g:/[\p{L}\p{N}]+/gu)??[]).length;
  assert.equal(words,r.words,slug);assert(locale==='ru'?words>=650&&words<=900:words>=230,slug);
  assert(body.split('\n').filter(l=>l.startsWith('|')).length>=(locale==='ru'?6:5),slug+' worksheet');
  assert(!/пек[иі]н|шаньдун|beijing|shandong|linyi|линьи|山东|临沂|北京|壹曙|yishu|eshsire\s+group|FloorScore|\bSGS\b|\bCE\b/i.test([r.title,body,r.alt,r.caption].join(' ')),slug);
  const a=assets[r.image];assert(a&&a.provenance&&r.imagePath===a.src&&r.alt&&r.caption,slug);
  if(locale==='ru')assert(/[А-Яа-яЁё]/.test(r.alt)&&/[А-Яа-яЁё]/.test(r.caption),slug);
  if(r.source==='extension48')assert(r.imageReview,slug);
  if(!images.has(r.image)){
    const buf=readFileSync(resolve('public'+r.imagePath)),sha=createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');
    assert.equal(sha,manifest.assetBlobSha[r.image],r.image+' image blob changed');images.add(r.image);
  }
  assert(r.products.length>0&&r.products.length===new Set(r.products).size);assert.equal(r.links.length,r.products.length);
  for(const [j,p] of r.products.entries()){
    assert(allowed.has(p)&&productPaths[p],p);products.add(p);const l=r.links[j];
    assert.equal(l.product,p);assert.equal(l.path,'/'+locale+productPaths[p]);assert.equal(l.quote,'/'+locale+'/contact?product='+p+'&article='+slug+'#quote-form');
    assert(existsSync(resolve('src/app/[locale]'+productPaths[p].split('#')[0]+'/page.tsx')),l.path);
    linkCount++;
  }
  const pack=read(folder+'JAN-FEB-2027-REVIEW-PART-'+(Math.floor(i/30)+1)+'.md');
  assert(pack.includes(body.replace(/\]\(\/(en|ru)\//g,'](https://www.eshsire.com/$1/')),slug+' body absent in review pack');
  assert(pack.includes('**SEO title:** '+r.metaTitle)&&pack.includes('**Target keyword:** '+r.keyword)&&pack.includes('**Meta description:** '+r.description));
  for(const l of r.links)assert(pack.includes('https://www.eshsire.com'+l.path)&&pack.includes('https://www.eshsire.com'+l.quote),slug);
  const p8=phrases(body,8),p5=phrases(body,5);let best8=0,best5=0,shared8Max=0,shared5Max=0,nearest8='',nearest5='';
  for(const [id,q8,q5] of prior){
    let s8=0,s5=0;for(const x of p8)if(q8.has(x))s8++;for(const x of p5)if(q5.has(x))s5++;
    const d8=(s8*2)/(p8.size+q8.size),d5=(s5*2)/(p5.size+q5.size);
    if(d8>best8){best8=d8;nearest8=id}if(d5>best5){best5=d5;nearest5=id}
    shared8Max=Math.max(shared8Max,s8);shared5Max=Math.max(shared5Max,s5);
    assert(d8<0.8,slug+' near duplicate '+id);
  }
  highest8=Math.max(highest8,best8);highest5=Math.max(highest5,best5);maxShared8=Math.max(maxShared8,shared8Max);maxShared5=Math.max(maxShared5,shared5Max);
  prior.push(['draft:'+slug,p8,p5]);results.push({slug,date,track,words,best8,nearest8,shared8Max,best5,nearest5,shared5Max});
}
const en=results.filter(r=>r.track!=='RU'),ru=results.filter(r=>r.track==='RU');
assert.equal(en.length,60);assert.equal(ru.length,30);
console.log(JSON.stringify({status:'editorial-check-pass-awaiting-approval',days:30,articles:90,original:42,extension:48,en:60,ru:30,wordRangeEn:[Math.min(...en.map(r=>r.words)),Math.max(...en.map(r=>r.words))],wordRangeRu:[Math.min(...ru.map(r=>r.words)),Math.max(...ru.map(r=>r.words))],historicalSources:history.length,highest8,highest5,maxShared8,maxShared5,images:images.size,products:[...products],linkPairs:linkCount,results},null,2));
