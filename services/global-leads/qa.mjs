import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {accept,sendNext,health,cleanupGlobal} from './core.mjs';
export const migration=await readFile(new URL('./migrations/001-init.sql',import.meta.url),'utf8');
export async function exercise(pool,other=pool){
  await pool.query(migration);
  const payload={name:'Synthetic fixture',email:'fixture@example.invalid',message:'QA only',productInterest:'spc-flooring',sourcePage:'homepage-quote'};
  const key=randomUUID(),cfg={secret:'isolated-fixture-key',payload,submissionKey:key,test:false,channels:['admin-email','webhook']};
  const xs=await Promise.all(Array.from({length:12},(_,i)=>accept(i%2?other:pool,{...cfg,submissionKey:i%3?key:randomUUID()})));
  assert.equal(xs.filter(x=>!x.duplicate).length,1);assert.equal(new Set(xs.map(x=>x.id)).size,1);
  assert.deepEqual(await accept(other,{...cfg,payload:{...payload,productInterest:'lvt-flooring'}}),{conflict:true});
  const y=await accept(other,{...cfg,submissionKey:randomUUID(),payload:{...payload,productInterest:'lvt-flooring'},test:true});assert.equal(y.duplicate,false);
  assert.equal(Number((await pool.query('SELECT count(*) n FROM global_lead_outbox')).rows[0].n),2);
  const sent=[];const fake=async(item,k)=>{sent.push({channel:item.channel,k});return {ok:true,receipt:'fixture'};};
  await Promise.all([sendNext(pool,fake),sendNext(other,fake),sendNext(pool,fake)]);
  assert.equal(sent.length,2);assert.equal(new Set(sent.map(x=>x.k)).size,2);
  assert.deepEqual(await health(pool),{review:0,due:0});
  const z=await accept(pool,{...cfg,submissionKey:randomUUID(),payload:{...payload,message:'QA second'},channels:['webhook']});
  assert.equal(await sendNext(other,async()=>{throw Error('ambiguous receiver')}),'review');
  assert.equal(await sendNext(pool,async()=>{throw Error('must not replay')}),'empty');
  assert.equal((await health(pool)).review,1);
  const a=await accept(pool,{...cfg,submissionKey:randomUUID(),payload:{...payload,message:'QA third'},channels:['admin-email']});
  let replayKey;assert.equal(await sendNext(pool,async(_,k)=>{replayKey=k;return {ok:false};}),'pending');
  await pool.query('UPDATE global_lead_outbox SET next_attempt_at=now() WHERE lead_id=$1',[a.id]);
  assert.equal(await sendNext(other,async(_,k)=>{assert.equal(k,replayKey);return {ok:true,receipt:'fixture-retry'};}),'sent');
  assert.equal((await pool.query('SELECT status FROM global_lead_outbox WHERE lead_id=$1',[z.id])).rows[0].status,'review');
  // Approved retention simulation: remove an eligible old QA record, retain a
  // review-required notification. Never choose a production retention period.
  const old=await accept(pool,{...cfg,submissionKey:randomUUID(),payload:{...payload,message:'QA expired test'},test:true});
  await pool.query("UPDATE global_leads SET created_at='2020-01-01' WHERE id=$1 OR id=$2",[old.id,z.id]);
  await assert.rejects(cleanupGlobal(pool,undefined));
  assert.equal(await cleanupGlobal(pool,1,new Date()),1);
  assert.equal((await pool.query('SELECT id FROM global_leads WHERE id=$1',[z.id])).rows.length,1);
  return {leads:4,notifications:4,sent:3,review:1};
}
