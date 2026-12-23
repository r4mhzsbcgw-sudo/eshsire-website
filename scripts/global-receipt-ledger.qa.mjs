import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { receiptLedger,fingerprint,deliverWithLedger,productionLedger } from "../src/lib/inquiries/durable-receipts.mjs";
const sql=await readFile(new URL("../deploy/global-inquiry/001-receipt-ledger.sql",import.meta.url),"utf8");
const maintenanceSql=await readFile(new URL("../deploy/global-inquiry/002-receipt-maintenance.sql",import.meta.url),"utf8");
const remote=process.env.QA_DATABASE_URL;
let dbA,dbB,close;
if(remote){
  // Explicit disposable database only. Never use real environment values.
  const u=new URL(remote); assert.equal(u.pathname,"/global_receipt_qa");
  assert.ok(["localhost","127.0.0.1"].includes(u.hostname),"CI fixture must never connect to a live provider");
  const {default:pg}=await import(process.env.PG_MODULE??"pg");
  dbA=new pg.Pool({connectionString:remote});dbB=new pg.Pool({connectionString:remote});
  close=async()=>{await dbA.end();await dbB.end()};
}else{
  const {PGlite}=await import(process.env.PGLITE_MODULE??"@electric-sql/pglite");
  dbA=new PGlite();dbB=dbA;close=()=>dbA.close();
}
try{
  if(remote) await dbA.query(sql); else await dbA.exec(sql);
  const columns=(await dbA.query("SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='global_inquiry_receipts' ORDER BY ordinal_position")).rows.map(r=>r.column_name);
  assert.deepEqual(columns,["fingerprint","inquiry_id","created_at","state","lease_token","lease_until","accepted_at","provider_receipt"]);
  const a=receiptLedger(dbA),b=receiptLedger(dbB);
  const fixture={name:"[TEST] synthetic fixture",email:"qa@example.invalid",message:"synthetic",productInterest:"oem"};
  const key=fingerprint(fixture,"isolated-qa-key-not-production");
  assert.equal(fingerprint({...fixture,userAgent:"different"},"isolated-qa-key-not-production"),key);
  assert.notEqual(fingerprint({...fixture,productInterest:"wall-panels"},"isolated-qa-key-not-production"),key);
  const concurrent=await Promise.all([a.reserve(key),b.reserve(key),a.reserve(key),b.reserve(key)]);
  assert.equal(concurrent.filter(r=>r.status==="reserved").length,1);
  const first=concurrent.find(r=>r.status==="reserved");
  assert.equal(await b.accept(key,first.token,""),false);
  await a.retry(key,first.token);
  const second=await b.reserve(key);
  assert.equal(second.status,"reserved");assert.equal(second.id,first.id);assert.equal(second.createdAt,first.createdAt);
  assert.equal(await a.accept(key,first.token,"fake-old-lease"),false);
  assert.equal(await b.accept(key,second.token,"fake-provider-receipt"),true);
  const restarted=receiptLedger(dbB);
  const dup=await restarted.reserve(key);assert.equal(dup.status,"duplicate");assert.equal(dup.id,first.id);
  assert.equal(await restarted.accept(key,second.token,"fake-provider-receipt"),false);
  const pendingKey=fingerprint({...fixture,message:"crash"},"isolated-qa-key-not-production");
  const lost=await a.reserve(pendingKey);
  await dbA.query("UPDATE global_inquiry_receipts SET lease_until=clock_timestamp()-interval '1 minute' WHERE fingerprint=$1",[pendingKey]);
  const recovered=await b.reserve(pendingKey);assert.equal(recovered.status,"reserved");assert.equal(recovered.id,lost.id);
  // Simulated provider with documented idempotency behavior: an accepted mail
  // followed by a lost DB acknowledgement must reuse the exact provider key.
  const sent=new Map();let providerDeliveries=0;
  function fakeSend(id){const k="global-admin/"+id;if(!sent.has(k)){sent.set(k,"fixture-mail-"+id);providerDeliveries++;}return sent.get(k);}
  const ackKey=fingerprint({...fixture,message:"provider-accepted-ack-lost"},"isolated-qa-key-not-production");
  const sending=await a.reserve(ackKey);const firstMail=fakeSend(sending.id);
  await dbA.query("UPDATE global_inquiry_receipts SET lease_until=clock_timestamp()-interval '1 minute' WHERE fingerprint=$1",[ackKey]);
  const resumed=await b.reserve(ackKey);assert.equal(fakeSend(resumed.id),firstMail);assert.equal(providerDeliveries,1);
  assert.equal(await b.accept(ackKey,resumed.token,firstMail),true);
  assert.equal(await a.accept(ackKey,sending.token,firstMail),false);
  await dbA.query("UPDATE global_inquiry_receipts SET created_at=clock_timestamp()-interval '24 hours',lease_until=clock_timestamp()-interval '1 minute' WHERE fingerprint=$1",[pendingKey]);
  assert.equal((await a.reserve(pendingKey)).status,"pending","do not replay after provider idempotency horizon");
  if(remote) await dbA.query(maintenanceSql); else await dbA.exec(maintenanceSql);
  await dbA.query("UPDATE global_inquiry_receipts SET accepted_at=clock_timestamp()-interval '7 days 1 minute' WHERE fingerprint=$1",[key]);
  const maintenance=await a.maintain();
  assert.deepEqual(maintenance,{purged:1,ambiguous:1});
  assert.deepEqual(await b.maintain(),{purged:0,ambiguous:1});
  assert.equal((await a.reserve(ackKey)).status,"duplicate","recent receipt preserved");
  assert.equal((await a.reserve(pendingKey)).status,"pending","ambiguous receipt preserved");
  assert.equal((await a.reserve(key)).status,"reserved","expired success can be treated as new");
  // Exercise the exact production orchestration against separate pools using
  // an in-memory provider adapter; both instances see the same durable state.
  const fakeProvider=new Map(); let adminCalls=0,customerCalls=0,confirmed=0;
  const body={...fixture,message:"[TEST] production orchestration fixture"};
  const make=(ledger,payload,test)=>({ledger,secret:"isolated-qa-key-not-production",payload,test,
    makeLead:(id,createdAt)=>({...payload,id,createdAt}),
    sendAdmin:async(lead,mailKey)=>{adminCalls++;await new Promise(r=>setTimeout(r,100));if(!fakeProvider.has(mailKey))fakeProvider.set(mailKey,"receipt-"+lead.id);return {ok:true,messageId:fakeProvider.get(mailKey)};},
    sendCustomer:async()=>{customerCalls++;}});
  const received=await Promise.all([deliverWithLedger(make(a,body,true)),deliverWithLedger(make(b,body,true))]);
  confirmed+=received.filter(r=>r.ok&&!r.duplicate).length;
  assert.equal(confirmed,1);assert.equal(adminCalls,1);assert.equal(customerCalls,0);
  assert.equal((await deliverWithLedger(make(b,body,true))).duplicate,true);
  assert.equal((await deliverWithLedger(make(a,{...body,productInterest:"lvt-flooring"},false))).ok,true);
  assert.equal(customerCalls,1);assert.equal(fakeProvider.size,2);
  const failed=make(a,{...body,message:"provider failure"},true);failed.sendAdmin=async()=>({ok:false});
  assert.equal((await deliverWithLedger(failed)).ok,false);
  assert.equal((await deliverWithLedger(make(b,failed.payload,true))).ok,true);
  // A receipt accepted by PR #27 uses the originally validated sourcePage.
  // PR #28 may normalize an unrecognized source before the outbound email.
  // Neither a deployment nor rollback may silently change the original HMAC.
  const original={...body,message:"[TEST] legacy receipt",sourcePage:"/en/contact"};
  const normalized={...original,sourcePage:"contact-page"};
  const oldKey=fingerprint(original,"isolated-qa-key-not-production");
  const oldReceipt=await a.reserve(oldKey);
  assert.equal(oldReceipt.status,"reserved");
  assert.equal(await a.accept(oldKey,oldReceipt.token,"legacy-provider-receipt"),true);
  const adminBefore=adminCalls,customerBefore=customerCalls;
  const crossRelease=await deliverWithLedger({...make(b,normalized,true),fingerprintPayload:original});
  assert.equal(crossRelease.ok,true);assert.equal(crossRelease.duplicate,true);
  assert.equal(crossRelease.lead.id,oldReceipt.id);
  assert.equal(adminCalls,adminBefore);assert.equal(customerCalls,customerBefore);
  console.log("PR #27 accepted-receipt compatibility across normalized source pages passed");
  const rows=(await dbA.query("SELECT * FROM public.global_inquiry_receipts")).rows;
  assert.doesNotMatch(JSON.stringify(rows),/qa@example\.invalid|production orchestration fixture|provider failure|productInterest/);
  // The separate app role is permitted to invoke the bounded cleanup only,
  // not to delete the underlying table directly.
  const role="global_receipt_qa_app";
  const grant=`CREATE ROLE ${role}; GRANT USAGE ON SCHEMA public TO ${role};
    GRANT SELECT, INSERT, UPDATE ON public.global_inquiry_receipts TO ${role};
    GRANT EXECUTE ON FUNCTION public.global_inquiry_maintenance() TO ${role};`;
  if(remote) await dbA.query(grant); else await dbA.exec(grant);
  const roleDb=remote?await dbA.connect():dbA;
  try {
    await roleDb.query(`SET ROLE ${role}`);
    await assert.rejects(()=>roleDb.query("DELETE FROM public.global_inquiry_receipts"), /permission denied/i);
    assert.deepEqual(await receiptLedger(roleDb).maintain(),{purged:0,ambiguous:1});
  }finally{
    await roleDb.query("RESET ROLE");
    if(remote) roleDb.release();
  }
  console.log(JSON.stringify({maintenance,repeatPurgeSafe:true,expiredPendingPreserved:true,directAppDeleteDenied:true}));
  const env={vercel:process.env.VERCEL_ENV,mirror:process.env.ESHSIRE_RU_MIRROR};
  try{process.env.VERCEL_ENV="preview";await assert.rejects(productionLedger,/outside global production/);process.env.VERCEL_ENV="production";process.env.ESHSIRE_RU_MIRROR="1";await assert.rejects(productionLedger,/outside global production/);}
  finally{if(env.vercel===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=env.vercel;if(env.mirror===undefined)delete process.env.ESHSIRE_RU_MIRROR;else process.env.ESHSIRE_RU_MIRROR=env.mirror;}
  console.log(JSON.stringify({minimalColumns:columns.length,rawCustomerDataAbsent:true,productionOrchestration:true,concurrentFirstReceipt:confirmed,testCustomerMail:0,providerNetwork:false,previewAndRussiaClosed:true}));
  console.log(JSON.stringify({engine:remote?"PostgreSQL separate pools":"PGlite",concurrentWinners:1,replayedSameId:true,staleWorkerRejected:true,firstCommitOnce:true,expiredAmbiguousBlocked:true,simulatedProviderDeliveries:providerDeliveries}));
}finally{await close();}
