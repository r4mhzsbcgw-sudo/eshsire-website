import assert from 'node:assert/strict';
import {readFileSync,existsSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {recoveryPlan,addRecoveryDays} from '../src/content/blog/editorial-recovery.mjs';
const read=path=>readFileSync(new URL(`../${path}`,import.meta.url),'utf8').replace(/\r\n/g,'\n');
const folder='content/blog/revisions/';
const base=read(folder+'jan-2027-review-pack.md');
const assets=JSON.parse(read(folder+'image-review.json')).assets;
const extensions=new Map();
for(const file of ['jan-2027-en-development.md','jan-2027-ru-development.md']){
  for(const [,slug,key,body] of read(folder+file).matchAll(/^## ([a-z0-9-]+) \| ([a-z0-9-]+)\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)){
    assert(!extensions.has(slug),'duplicate development '+slug);
    extensions.set(slug,{key,body:body.trim()});
  }
}
const publishedSources=[...JSON.parse(read('content/blog/blogQueue.en.json')).entries,...JSON.parse(read('content/blog/russian-daily.json')),...JSON.parse(read('src/content/blog/factory-editorial.json'))];
const existing=new Set(publishedSources.map(p=>p.slug));
function phrases(text){const w=text.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];return new Set(w.slice(7).map((_,i)=>w.slice(i,i+8).join(' ')));}
const prior=publishedSources.flatMap(p=>p.body?[[p.slug,phrases(p.body)]]:p.blocks?[[p.slug,phrases(p.blocks.flatMap(x=>[x.text,...(x.items??[]),...(x.rows??[]).flat()].filter(Boolean)).join(' '))]]:[]);
const records=[];
const rendered=['# ESHSIRE — January editorial review (42 full manuscripts)','**AWAITING APPROVAL / 待审核 / НЕ ОПУБЛИКОВАНО**','Nominal editorial days only; not a publication schedule. Source bodies, reviewed contextual images, localized product routes, worksheets and quote CTA. No customer case, test result, stock or order is asserted. Editor must approve factual scope, language and final schedule before any queue import.'];
for(const [,day,section] of base.matchAll(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)){
  const triad=[];
  for(const [,track,slug,title,initial] of section.matchAll(/^### (EN-SPC|EN-WALL|RU) \| ([a-z0-9-]+) \| (.+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)){
    assert(!existing.has(slug),`slug already in a release source: ${slug}`);existing.add(slug);
    const ext=extensions.get(slug);assert(ext,`missing authored supplement ${slug}`);
    const asset=assets[ext.key];assert(asset&&asset.provenance&&existsSync(resolve('public'+asset.src)),`missing reviewed image ${slug}`);
    const ru=track==='RU';
    const alt=ru?ext.body.match(/^Изображение: (.+)$/m)?.[1]:asset.alt;
    const caption=ru?ext.body.match(/^Подпись: (.+)$/m)?.[1]:asset.caption;
    assert(alt&&caption&&(!ru||/[А-Яа-яЁё]/.test(alt)),`missing native alt/caption ${slug}`);
    const supplement=ext.body.replace(/^Изображение:.*$|^Подпись:.*$/gm,'').trim();
    const body=initial.trim()+'\n\n'+supplement;
    const words=(body.match(ru?/[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*/g:/[\p{L}\p{N}]+/gu)??[]).length;
    assert(ru?words>=650&&words<=900:words>=230,`${slug}: ${words} words`);
    assert(body.split('\n').filter(line=>line.startsWith('|')).length>=(ru?6:5),`worksheet too short ${slug}`);
    assert(!/пек[иі]н|шаньдун|beijing|shandong|linyi|линьи|山东|临沂|北京|壹曙|yishu|eshsire\s+group|FloorScore|\bSGS\b|\bCE\b/i.test([title,body,alt,caption].join(' ')),`restricted copy ${slug}`);
    const windows=phrases(body);
    for(const [other,older] of prior){let shared=0;for(const phrase of windows)if(older.has(phrase))shared++;assert(shared*2/(windows.size+older.size)<0.8,`near-duplicate manuscript ${slug} / ${other}`);}
    prior.push([slug,windows]);
    const locale=ru?'ru':'en';
    const product=track==='EN-WALL'||(ru&&slug.startsWith('ru-wall-panel'))?'wall-panels':'spc-flooring';
    assert(body.includes(`/${locale}/${product}`),`missing specific product path ${slug}`);
    const quote=`/${locale}/contact?product=${product}#quote-form`;
    const cta=ru?'Запросить условия поставки и образец':'Request model-specific samples and a quotation';
    const proposedDay=addRecoveryDays(recoveryPlan.at(-1).day,1+Math.floor(records.length/3));
    triad.push(track);records.push({day,proposedDay,track,slug,title,words,product,locale,image:asset.src,alt,caption,quote,status:'awaiting-approval'});
    rendered.push(`\n---\n\n## ${proposedDay} · ${track} · ${title}\n\n**Draft slug:** ${slug} · **Words:** ${words}\n\n![${alt}](https://www.eshsire.com${asset.src})\n\n*${caption}*\n\n${body.replace(/\]\(\/(en|ru)\//g,'](https://www.eshsire.com/$1/')}\n\n[${cta}](https://www.eshsire.com${quote})\n`);
  }
  assert.deepEqual(triad,['EN-SPC','EN-WALL','RU']);
}
assert.equal(records.length,42);assert.equal(extensions.size,42);
assert.equal(records[0].proposedDay,'2027-01-09');
assert.equal(records.at(-1).proposedDay,'2027-01-22');
assert.equal(new Set(records.map(r=>r.proposedDay)).size,14);
assert.equal(new Set(records.map(r=>r.title)).size,42);
assert.equal(recoveryPlan.length,16);
assert(records.every(r=>r.status==='awaiting-approval'&&!recoveryPlan.some(p=>[p.spc,p.wall,p.ru].includes(r.slug))));
for(const r of records)assert(extensions.has(r.slug));
const english=records.filter(r=>r.track!=='RU'),russian=records.filter(r=>r.track==='RU');
console.log(JSON.stringify({status:'awaiting-approval',days:14,english:english.length,russian:russian.length,englishWordRange:[Math.min(...english.map(x=>x.words)),Math.max(...english.map(x=>x.words))],russianWordRange:[Math.min(...russian.map(x=>x.words)),Math.max(...russian.map(x=>x.words))],images:[...new Set(records.map(x=>x.image))].length,records},null,2));
if(process.argv[2])writeFileSync(resolve(process.argv[2]),rendered.join('\n'),'utf8');
