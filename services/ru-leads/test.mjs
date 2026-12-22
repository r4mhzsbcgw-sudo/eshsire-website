import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {once} from "node:events";
import {randomUUID} from "node:crypto";
import {test} from "node:test";
import {PGlite} from "@electric-sql/pglite";
import {service} from "./http.mjs";
import {validate,sendNext,purge,cleanupQuota,queueHealth,thicknesses,layers,installations} from "./core.mjs";

export const synthetic={product:"lvt",name:"QA",company:"Synthetic Ltd",country:"RU",contact:"qa@example.invalid",destination:"QA",quantity:"QA",notes:"synthetic-not-a-real-lead",channel:"email",thickness:"6",installation:"dryback",layer:"0.3",acknowledged:true};
export const migrate=(await Promise.all(["001-init.sql","002-quote-categories.sql","003-measurement-dispatch.sql","004-aligned-quote-categories.sql"].map(name=>readFile(new URL("./migrations/"+name,import.meta.url),"utf8")))).join("\n");
export async function fixture() {
  const db=new PGlite();
  await db.exec(migrate);
  // serialize the single WASM engine's client leases; production uses pg.Pool.
  let queue=Promise.resolve();
  const pool={async query(...args){const x=await pool.connect();try{return await x.query(...args)}finally{x.release()}},async connect(){
    let unlock;const previous=queue;queue=new Promise(r=>{unlock=r});await previous;
    return {query:db.query.bind(db),release:unlock};
  }};
  const cfg={test:true,intake:true,admin:true,detailsApproved:false,notice:"qa",basis:"qa",digestKey:"qa-digest-not-a-secret",rateKey:"qa-rate-not-a-secret",rateLimit:50,origin:""};
  const server=service(pool,cfg,async h=>h==="Bearer qa-mfa"?"qa":null);
  server.listen(0,"127.0.0.1");await once(server,"listening");
  cfg.origin="http://127.0.0.1:"+server.address().port;
  return {db,pool,cfg,server,async close(){server.close();await once(server,"close");await db.close()}};
}

if(process.argv[1]?.endsWith("/test.mjs")||process.argv[1]?.endsWith("\\test.mjs")) test("PGlite unit and isolated HTTP checks",async()=>{
  const {db,pool,cfg,close}=await fixture();
  try {
    const probe=()=>fetch(cfg.origin+"/ready");
    assert.equal((await probe()).status,503);
    Object.assign(cfg,{test:false,noticeApproved:true,noticeText:"isolated test"});
    assert.deepEqual(await (await probe()).json(),{ready:true});
    cfg.intake=false;
    assert.equal((await probe()).status,503);
    Object.assign(cfg,{test:true,intake:true,noticeApproved:false,noticeText:""});
    const key=randomUUID();
    const post=(body=synthetic,id=key,origin=cfg.origin)=>fetch(cfg.origin+"/api/leads",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json","Idempotency-Key":id},body:JSON.stringify(body)});
    const n=async(t)=>Number((await db.query("SELECT count(*) AS n FROM "+t)).rows[0].n);
    assert.ok(validate({...synthetic,thickness:"1.5",installation:"click"},cfg));
    assert.equal(validate({...synthetic,thickness:"99"},cfg),null);
    assert.equal(validate({...synthetic,installation:"self-set"},cfg),null);
    assert.ok(validate({...synthetic,installation:"loose-lay",thickness:"2.5",layer:"custom"},cfg));
    assert.deepEqual(thicknesses,["1.5","2","2.5","3","4","5","6"]);
    assert.deepEqual(layers,["0.2","0.3","0.5","custom"]);
    assert.deepEqual(installations,["dryback","self-adhesive","loose-lay","click"]);
    for(const thickness of thicknesses) for(const layer of layers) for(const installation of installations){
      const parsed=validate({...synthetic,thickness,layer,installation},cfg);
      assert.ok(parsed,`independent request preferences must be accepted: ${thickness}/${layer}/${installation}`);
    }
    const notice=await fetch(cfg.origin+"/privacy").then(r=>r.text());
    assert.match(notice,/not-published/);
    assert.equal((await post(synthetic,key,"https://outside.invalid")).status,403);
    assert.equal((await post({...synthetic,website:"spam"})).status,400);
    cfg.intake=false;assert.equal((await post()).status,503);cfg.intake=true;
    await db.exec("ALTER TABLE notification_outbox ADD CONSTRAINT qa_force_fail CHECK (false)");
    assert.equal((await post()).status,503);
    assert.equal(await n("leads"),0);assert.equal(await n("consent_records"),0);
    await db.exec("ALTER TABLE notification_outbox DROP CONSTRAINT qa_force_fail");
    const responses=await Promise.all([post(),post()]);
    assert.deepEqual(responses.map(r=>r.status).sort(),[200,201]);
    assert.equal(await n("leads"),1);assert.equal(await n("notification_outbox"),1);
    assert.equal(await n("lead_measurement"),0);
    const lead=await responses[0].json();
    assert.equal((await post({...synthetic,quantity:"changed"})).status,409);
    const html=await fetch(cfg.origin+"/").then(r=>r.text());
    assert.doesNotMatch(html,/synthetic-not-a-real-lead|@example\.invalid|googletagmanager|mc\.yandex/);
    await db.query("INSERT INTO admin_users VALUES('qa','privacy',true,true)");
    assert.equal((await fetch(cfg.origin+"/admin/leads")).status,401);
    const headers={Authorization:"Bearer qa-mfa"};
    const list=await fetch(cfg.origin+"/admin/leads",{headers}).then(r=>r.text());
    assert.doesNotMatch(list,/synthetic-not-a-real-lead|@example\.invalid/);
    assert.equal((await fetch(cfg.origin+"/admin/leads/"+lead.id,{headers})).status,403);
    assert.equal((await fetch(cfg.origin+"/admin/export",{headers})).status,403);
    assert.deepEqual(await queueHealth(pool),{due:1,dead:0});
    const fail=async()=>{throw new Error("synthetic SMTP outage")};
    assert.equal(await sendNext(pool,fail,2),"pending");
    await db.exec("UPDATE notification_outbox SET next_attempt_at=now()");
    assert.equal(await sendNext(pool,fail,2),"dead");
    assert.deepEqual(await queueHealth(pool),{due:0,dead:1});
    assert.equal(await n("leads"),1);
    const recovery=()=>fetch(cfg.origin+"/admin/outbox/"+lead.id+"/retry",{method:"POST",headers:{...headers,Origin:cfg.origin}});
    assert.equal((await recovery()).status,403);
    await db.query("UPDATE admin_users SET role='manager' WHERE subject='qa'");
    assert.equal((await recovery()).status,403);
    cfg.recoveryApproved=true;
    assert.equal((await recovery()).status,200);
    assert.equal((await recovery()).status,409);
    assert.equal(Number((await db.query("SELECT count(*) n FROM admin_access_logs WHERE action='outbox_requeue'")).rows[0].n),1);
    assert.equal(await sendNext(pool,async payload=>{
      assert.deepEqual(Object.keys(payload).sort(),["attempts","created_at","inquiry_id"]);
    }),"sent");
    await db.exec("UPDATE notification_outbox SET status='leased',lease_until=now()-interval '1 second'");
    let ambiguousSent=false;assert.equal(await sendNext(pool,async()=>{ambiguousSent=true;},6,()=>false),"empty");assert.equal(ambiguousSent,false);
    assert.equal((await db.query("SELECT last_error_code FROM notification_outbox")).rows[0].last_error_code,"delivery_uncertain");
    assert.equal((await recovery()).status,409);
    await db.query("UPDATE notification_outbox SET last_error_code='delivery_failed'");
    assert.equal((await recovery()).status,409,"legacy unclassified errors also require reconciliation");
    const backup=await db.dumpDataDir();
    const restored=new PGlite({loadDataDir:backup});
    try { assert.equal((await restored.query("SELECT count(*)::int AS n FROM leads")).rows[0].n,1); }
    finally { await restored.close(); }
    assert.equal(await purge(pool,lead.id,"qa"),true);
    assert.equal((await db.query("SELECT details FROM leads")).rows[0].details,null);
    assert.equal(await n("consent_records"),0);
    const time=new Date("2026-01-01T02:13:00Z");
    await db.query("INSERT INTO intake_quota VALUES ('old','2026-01-01T00:00:00Z',1),('active','2026-01-01T02:10:00Z',1)");
    await assert.rejects(cleanupQuota(pool,undefined,time));
    const removed=await cleanupQuota(pool,1,time);
    assert.equal(removed,1);
    assert.ok((await db.query("SELECT 1 FROM intake_quota WHERE bucket='active'")).rows.length);
    // A production-mode receipt simulation, with no networked analytics.
    cfg.test=false;cfg.measurementApproved=true;
    const liveKey=randomUUID();
    const eligible={...synthetic,channel:"phone",contact:"+1 202 555 0100",analyticsConsent:true};
    assert.equal((await post(eligible,liveKey)).status,201);
    assert.equal((await post(eligible,liveKey)).status,200);
    assert.equal(await n("lead_measurement"),2);
    for(const body of [{...eligible,analyticsConsent:false},{...eligible,name:"[TEST] Fixture"},{...synthetic,analyticsConsent:true},{...synthetic,contact:"fixture@example.com",analyticsConsent:true}]){
      assert.equal((await post(body,randomUUID())).status,201);
      assert.equal(await n("lead_measurement"),2);
    }
  } finally { await close(); }
});
