import english from '../../../content/blog/blogQueue.en.json' with {type:'json'};
import russian from '../../../content/blog/russian-daily.json' with {type:'json'};
import launch from '../../../content/blog/russian-daily-launch.json' with {type:'json'};
import {BLOG_HOLD_LAST_PUBLIC_DAY, publicBlogTime} from './editorial-hold.mjs';
import {russianReleaseAt, russianReleasePlan, validDay} from './russian-daily-schedule.mjs';

// Explicit approved first complete day; the original dates/slots stay intact.
// Only the reviewed December inventory is eligible. January manuscripts are
// physically separate from both queues and cannot be released by this gate.
export const RECOVERY_START_DAY = '2026-12-24';
export const RECOVERY_SOURCE_END = '2026-12-31';
const DAY = 86400000;
export function addRecoveryDays(day, count) {
  return new Date(Date.parse(day+'T00:00:00Z')+count*DAY).toISOString().slice(0,10);
}

export function buildRecoveryPlan(en, ru, launchDate, startDay) {
  if (!validDay(startDay) || startDay <= BLOG_HOLD_LAST_PUBLIC_DAY || !validDay(launchDate)) return [];
  const plan=[];
  const seen=new Set();
  for(let source=addRecoveryDays(BLOG_HOLD_LAST_PUBLIC_DAY,1);source<=RECOVERY_SOURCE_END;source=addRecoveryDays(source,1)) {
    const pair=en.filter(p=>p.publishDate===source && p.locale==='en');
    const one=ru.filter(p=>russianReleaseAt(launchDate,p.slot).slice(0,10)===source);
    // Stop at a gap rather than publish an incomplete triad or skip ahead.
    if(pair.length!==2 || one.length!==1 || one[0].review!=='approved' ||
      pair.some(p=>p.status!=='scheduled'||p.approvedForPublish!==true||p.isPlaceholder!==false||
        p.publishGroupDate!==source||typeof p.body!=='string'||p.body.replace(/\s+/g,' ').trim().length<1000)||
      pair.filter(p=>p.publishSlot==='flooring').length!==1||pair.filter(p=>p.publishSlot==='wall-panel').length!==1) break;
    const spc=pair.find(p=>p.publishSlot==='flooring').slug, wall=pair.find(p=>p.publishSlot==='wall-panel').slug, russianSlug=one[0].slug;
    const ids=[spc,wall,russianSlug];
    if(new Set(ids).size!==3||ids.some(id=>seen.has(id))) break;
    ids.forEach(id=>seen.add(id));
    plan.push({source,day:addRecoveryDays(startDay,plan.length),spc,wall,ru:russianSlug});
  }
  return plan;
}

export const recoveryPlan=buildRecoveryPlan(english.entries,russian,launch.approvedLaunchDate,RECOVERY_START_DAY);
const byEnglish=new Map(recoveryPlan.flatMap(p=>[[p.spc,p],[p.wall,p]]));
const byRussian=new Map(recoveryPlan.map(p=>[p.ru,p]));

export function englishEffectiveDay(entry) {
  if (!validDay(entry.publishDate)) return null;
  if (entry.publishDate<=BLOG_HOLD_LAST_PUBLIC_DAY) return entry.publishDate;
  const item=byEnglish.get(entry.slug);
  return item?.source===entry.publishDate ? item.day : null;
}

export function russianRecoveredPlan(posts, launchDate, now, preview=false) {
  const original=russianReleasePlan(posts,launchDate,publicBlogTime(now),preview);
  return original.map(item=>{
    const source=item.at.slice(0,10);
    if(source<=BLOG_HOLD_LAST_PUBLIC_DAY) return item;
    const slot=byRussian.get(item.slug);
    if(!slot || slot.source!==source) return {...item,approved:false,released:false};
    const at=slot.day+'T06:00:00.000Z';
    // Preview simulation cannot approve a held article that was not reviewed.
    const approved=posts.find(post=>post.slug===item.slug)?.review==='approved';
    return {slug:item.slug,at,approved,released:approved&&Date.parse(at)<=now};
  });
}
