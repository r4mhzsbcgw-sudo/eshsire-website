import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {addRecoveryDays,buildRecoveryPlan,englishEffectiveDay,recoveryPlan,RECOVERY_START_DAY,russianRecoveredPlan} from '../src/content/blog/editorial-recovery.mjs';
import {beijingToday,isBlogQueueEntryPublishable} from '../src/content/blog/publishing.ts';
import {russianReleaseAt} from '../src/content/blog/russian-daily-schedule.mjs';
import {readBlogArchives} from './lib/blog-archives.mjs';
const read=name=>JSON.parse(readFileSync(new URL(`../content/blog/${name}.json`,import.meta.url),'utf8'));
const en=read('blogQueue.en').entries, ru=read('russian-daily'), launch=read('russian-daily-launch').approvedLaunchDate;
assert.equal(recoveryPlan.length,16);
assert.equal(new Set(recoveryPlan.flatMap(p=>[p.spc,p.wall,p.ru])).size,48);
const oldEnglish=en.filter(p=>p.publishDate<='2026-12-15'&&isBlogQueueEntryPublishable(p,'2026-12-15'));
const enDue=now=>en.filter(p=>isBlogQueueEntryPublishable(p,beijingToday(now)));
const ruDue=now=>russianRecoveredPlan(ru,launch,now).filter(p=>p.released);
const atEn=day=>Date.parse(day+'T00:00:00+08:00');
const atRu=day=>Date.parse(day+'T06:00:00Z');
for(const [i,p] of recoveryPlan.entries()) {
  assert.equal(p.day,addRecoveryDays(RECOVERY_START_DAY,i));
  assert.equal(p.source,addRecoveryDays('2026-12-16',i));
  assert.equal(enDue(atEn(p.day)-1).length,oldEnglish.length+i*2);
  assert.equal(enDue(atEn(p.day)).length,oldEnglish.length+(i+1)*2);
  assert.equal(ruDue(atRu(p.day)-1).length,14+i);
  assert.equal(ruDue(atRu(p.day)).length,15+i);
  assert(enDue(atEn(p.day)).some(x=>x.slug===p.spc&&englishEffectiveDay(x)===p.day));
  assert(enDue(atEn(p.day)).some(x=>x.slug===p.wall&&englishEffectiveDay(x)===p.day));
  assert(ruDue(atRu(p.day)).some(x=>x.slug===p.ru&&x.at===p.day+'T06:00:00.000Z'));
}
const end=Date.parse('2027-02-01T00:00:00Z');
assert.equal(enDue(end).length,oldEnglish.length+32);
assert.equal(ruDue(end).length,30);
for(const p of oldEnglish) assert.equal(englishEffectiveDay(p),p.publishDate);
for(const p of ruDue(end).slice(0,14)) assert.equal(p.at,russianReleaseAt(launch,ru.find(x=>x.slug===p.slug).slot));
const broken=en.map(p=>p.slug===recoveryPlan[3].spc?{...p,approvedForPublish:false}:p);
assert.equal(buildRecoveryPlan(broken,ru,launch,RECOVERY_START_DAY).length,3);
assert.deepEqual(buildRecoveryPlan(en,ru,launch,null),[]);
console.log('FIFO: 16 complete triads, exact 48 daily boundary checks, original URLs/dates and approval gap protection PASS');
console.table(recoveryPlan);

// Actual rendered route checks on a local production build in Preview QA mode.
// The review clock is unavailable to real Production and Moscow environments.
const base=process.argv[2];
if(base) {
  assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/,'Never use this simulated-clock test on production');
  const first=recoveryPlan[0], next=recoveryPlan[1];
  const cases=[atEn(first.day)-1000,atEn(first.day),atRu(first.day)-1000,atRu(first.day),atEn(next.day),atRu(next.day)];
  const factory=JSON.parse(readFileSync(new URL('../src/content/blog/factory-editorial.json',import.meta.url),'utf8'));
  let baseline;
  for(const now of cases) {
    const stamp=new Date(now).toISOString().replace('.000Z','Z');
    async function request(path){const url=new URL(path,base);url.searchParams.set('ruBlogAt',stamp);return fetch(url,{redirect:'manual',cache:'no-store',signal:AbortSignal.timeout(30000)});}
    async function readPage(path){const r=await request(path);assert.equal(r.status,200,path);assert.match(r.headers.get('x-robots-tag')??'',/noindex/i);return r.text();}
    const xml=await readPage('/sitemap.xml');
    const sitemap=new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(m=>[m[1],m[2]]));
    const archives=Object.fromEntries(await Promise.all(['en','ru'].map(async locale=>[locale,(await readBlogArchives(locale,readPage)).articles])));
    const enLive=new Set(enDue(now).map(p=>p.slug)),ruLive=new Set(ruDue(now).map(p=>p.slug));
    for(const p of recoveryPlan) for(const [lang,slug,expected] of [['en',p.spc,enLive.has(p.spc)],['en',p.wall,enLive.has(p.wall)],['ru',p.ru,ruLive.has(p.ru)]]) {
      const path=`/${lang}/blog/${slug}`,url='https://www.eshsire.com'+path;
      assert.equal(archives[lang].has(path),expected,`${stamp} archive ${path}`);
      assert.equal(sitemap.has(url),expected,`${stamp} sitemap ${path}`);
      if(expected) assert.equal(Date.parse(sitemap.get(url)),Date.parse(lang==='en'?p.day:p.day+'T06:00:00Z'),`${stamp} lastmod ${path}`);
      if(p===first||p===next){const res=await request(path);assert.equal(res.status,expected?200:404,`${stamp} detail ${path}`);if(expected){const body=await res.text();assert(body.includes(`href="${url}"`),path);}else await res.body?.cancel();}
    }
    const urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
    assert.equal(new Set(urls).size,urls.length,'duplicate sitemap loc');
    if(!baseline){baseline=new Set(urls);assert.equal(baseline.size,492);}
    const expectedUrls=new Set(baseline);
    // The already-reviewed, independent four-language factory series continues
    // unchanged. It may add an existing or new URL on its own scheduled day.
    for(const p of factory.filter(p=>p.date<=beijingToday(now))) for(const lang of Object.keys(p.editions)) expectedUrls.add(`https://www.eshsire.com/${lang}/blog/${p.slug}`);
    for(const p of recoveryPlan){for(const slug of [p.spc,p.wall])if(enLive.has(slug))expectedUrls.add(`https://www.eshsire.com/en/blog/${slug}`);if(ruLive.has(p.ru))expectedUrls.add(`https://www.eshsire.com/ru/blog/${p.ru}`);}
    assert.deepEqual([...new Set(urls)].sort(),[...expectedUrls].sort(),`${stamp}: sitemap set`);
    console.log(`${stamp}: detail, full archives, exact sitemap dates, counts and Preview noindex PASS`);
  }
}
