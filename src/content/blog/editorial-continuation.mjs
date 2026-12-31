import {createHash} from 'node:crypto';
import part1 from '../../../content/blog/continuation-2027-part-1.json' with {type:'json'};
import part2 from '../../../content/blog/continuation-2027-part-2.json' with {type:'json'};
import part3 from '../../../content/blog/continuation-2027-part-3.json' with {type:'json'};
import approval from '../../../content/blog/continuation-2027-approval.json' with {type:'json'};
import {addRecoveryDays,recoveryPlan} from './editorial-recovery.mjs';

export const APPROVED_SOURCE = '1ec39f000e3fd289df821baa2d69483ef4b4a9e2';
export const FIRST_DAY = '2027-01-09';
export const LAST_DAY = '2027-02-07';
export const continuationEntries = [...part1,...part2,...part3];
export const continuationApproval = approval;
export const articleDigest = record => createHash('sha256').update(JSON.stringify(record),'utf8').digest('hex');
const tracks = ['EN-SPC','EN-WALL','RU'];
const at = (day,track) => day + (track === 'RU' ? 'T09:00:00+03:00' : 'T00:00:00+08:00');

// Approve a complete, immutable triad per day. Any gap or changed content blocks
// that entire day and all later days, not just the changed article.
export function buildContinuationPlan(entries,approved,priorPlan){
  if(approved?.approvedForPublish!==true || approved.sourceCommit!==APPROVED_SOURCE ||
    approved.firstDay!==FIRST_DAY || approved.lastDay!==LAST_DAY ||
    !Array.isArray(approved.articles) || !Array.isArray(entries) ||
    priorPlan?.length!==16 || priorPlan.at(-1)?.day!=='2027-01-08') return [];
  const digests=new Map(approved.articles.map(r=>[r.slug,r.sha256]));
  if(digests.size!==approved.articles.length || entries.length>90 || digests.size>90 ||
    new Set(entries.map(r=>r.slug)).size!==entries.length) return [];
  const seen=new Set(priorPlan.flatMap(r=>[r.spc,r.wall,r.ru]));
  const plan=[];
  for(let i=0;i<30;i++){
    const day=addRecoveryDays(FIRST_DAY,i);
    const group=entries.slice(i*3,i*3+3);
    if(group.length!==3 || group.some((r,j)=>!r || r.date!==day || r.track!==tracks[j] ||
      r.locale!==(j===2?'ru':'en') || r.proposedPublishAt!==at(day,r.track) ||
      !/^[a-z0-9-]{1,100}$/.test(r.slug) || seen.has(r.slug) ||
      typeof r.body!=='string' || r.body.trim().length<1000 ||
      !Array.isArray(r.products) || !r.products.length ||
      typeof r.imagePath!=='string' || !r.imagePath.startsWith('/images/') ||
      digests.get(r.slug)!==articleDigest(r))) break;
    group.forEach(r=>seen.add(r.slug));
    plan.push(...group);
  }
  return plan;
}
export const continuationPlan=buildContinuationPlan(continuationEntries,approval,recoveryPlan);
export function getContinuationEntries(locale,now=Date.now()){
  return continuationPlan.filter(r=>r.locale===locale && Date.parse(r.proposedPublishAt)<=now);
}
