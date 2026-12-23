import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {BLOG_HOLD_LAST_PUBLIC_DAY, publicBlogDay, publicBlogTime} from '../src/content/blog/editorial-hold.mjs';
import {russianReleaseAt} from '../src/content/blog/russian-daily-schedule.mjs';
const read = name => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8').replace(/\r\n/g,'\n');
const pack = read('content/blog/revisions/jan-2027-review-pack.md');
const en = JSON.parse(read('content/blog/blogQueue.en.json')).entries;
const ru = JSON.parse(read('content/blog/russian-daily.json'));
const launch = JSON.parse(read('content/blog/russian-daily-launch.json'));
assert.equal(BLOG_HOLD_LAST_PUBLIC_DAY, '2026-12-15');
assert.equal(publicBlogDay('2027-01-14'), '2026-12-15');
assert.equal(new Date(publicBlogTime(Date.parse('2027-01-14T12:00:00Z'))).toISOString(), '2026-12-15T15:59:59.999Z');
const approvedDate = launch.approvedLaunchDate;
assert.equal(approvedDate, '2026-12-01');
const existing = new Set([...en, ...ru].map(x => x.slug));
const days = [...pack.matchAll(/^## (\d{4}-\d{2}-\d{2})\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)];
const articles = [];
function dayAt(date, offset) { return new Date(Date.parse(date+'T00:00:00Z') + offset*86400000).toISOString().slice(0,10); }
assert.equal(days.length,14);
for (const [index, [,date,section]] of days.entries()) {
  assert.equal(date,dayAt('2027-01-01',index));
  const entries = [...section.matchAll(/^### (EN-SPC|EN-WALL|RU) \| ([a-z0-9-]+) \| (.+)\n([\s\S]*?)(?=^### |$(?![\s\S]))/gm)];
  assert.deepEqual(entries.map(x=>x[1]),['EN-SPC','EN-WALL','RU']);
  for (const [,track,slug,title,body] of entries) {
    assert(!existing.has(slug),`slug collision: ${slug}`); existing.add(slug);
    const words = body.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
    assert(words>=100,`missing manuscript: ${slug}`);
    assert((body.match(/\n\n/g)?.length ?? 0)>=2,`missing sections: ${slug}`);
    assert(body.includes(track==='RU'?'/ru/':'/en/'),`missing localized internal link: ${slug}`);
    if(track==='RU') assert(/[А-Яа-яЁё]/.test(title));
    articles.push({date,track,slug,title,words,review:'awaiting-approval'});
  }
}
assert.equal(articles.length,42);
// Existing dated inventory is not edited. This is a proposed, relative FIFO
// recovery calendar, not an active release rule or runtime configuration.
const plan=[];
const start=process.argv[2]??'2027-01-01';
assert(/^\d{4}-\d{2}-\d{2}$/.test(start) && dayAt(start,0)===start && start>'2026-12-23');
for(let i=0;i<16;i++) {
  const date=dayAt('2026-12-16',i);
  const pair=en.filter(x=>x.publishDate===date && x.status==='scheduled' && x.approvedForPublish && !x.isPlaceholder);
  assert.equal(pair.length,2,`missing old pair: ${date}`);
  assert.deepEqual(pair.map(x=>x.publishSlot).sort(),['flooring','wall-panel']);
  const one=ru.filter(x=>x.review==='approved' && russianReleaseAt(approvedDate,x.slot).slice(0,10)===date);
  assert.equal(one.length,1,`missing old Russian article: ${date}`);
  plan.push({recoveryDay:dayAt(start,i),originalDate:date,spc:pair.find(x=>x.publishSlot==='flooring').slug,wall:pair.find(x=>x.publishSlot==='wall-panel').slug,ru:one[0].slug,status:'existing-approved-held'});
}
for(let i=0;i<14;i++) {
  const date=dayAt('2027-01-01',i), entries=articles.filter(x=>x.date===date);
  plan.push({recoveryDay:dayAt(start,16+i),originalDate:date,spc:entries[0].slug,wall:entries[1].slug,ru:entries[2].slug,status:'draft-not-eligible'});
}
assert.equal(new Set(plan.flatMap(x=>[x.spc,x.wall,x.ru])).size,90);
console.log(JSON.stringify({freeze:BLOG_HOLD_LAST_PUBLIC_DAY,heldAndFutureApprovedDays:16,nominalDraftDays:14,draftCount:articles.length,articles,plan},null,2));
