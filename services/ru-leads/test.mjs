import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {once} from "node:events";
import {randomUUID} from "node:crypto";
import {test} from "node:test";
import {PGlite} from "@electric-sql/pglite";
import {service} from "./http.mjs";
import {validate,sendNext,purge} from "./core.mjs";

export const synthetic={product:"lvt",name:"QA",company:"Synthetic Ltd",country:"RU",contact:"qa@example.invalid",destination:"QA",quantity:"QA",notes:"synthetic-not-a-real-lead",channel:"email",thickness:"6",installation:"dryback",layer:"0.3",acknowledged:true};
export const migrate=await readFile(new URL("./migrations/001-init.sql",import.meta.url),"utf8");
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

if(process.argv[1]?.endsWith("/test.mjs")||process.argv[1]?.endsWith("\\test.mjs")) test("synthetic PostgreSQL and HTTP isolation",async()=>{
  const {db,pool,cfg,close}=await fixture();
  try {
    const key=randomUUID();
    const post=(body=synthetic,id=key,origin=cfg.origin)=>fetch(cfg.origin+"/api/leads",{method:"POST",headers:{Origin:origin,"Content-Type":"application/json","Idempotency-Key":id},body:JSON.stringify(body)});
    const n=async(t)=>Number((await db.query("SELECT count(*) AS n FROM "+t)).rows[0].n);
    assert.ok(validate({...synthetic,thickness:"1.5",installation:"click"},cfg));
    assert.equal(validate({...synthetic,thickness:"99"},cfg),null);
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
    const fail=async()=>{throw new Error("synthetic SMTP outage")};
    assert.equal(await sendNext(pool,fail,2),"pending");
    await db.exec("UPDATE notification_outbox SET next_attempt_at=now()");
    assert.equal(await sendNext(pool,fail,2),"dead");
    assert.equal(await n("leads"),1);
    await db.exec("UPDATE notification_outbox SET status='pending',next_attempt_at=now(),attempts=0");
    assert.equal(await sendNext(pool,async payload=>{
      assert.deepEqual(Object.keys(payload).sort(),["attempts","created_at","inquiry_id","product"]);
    }),"sent");
    const backup=await db.dumpDataDir();
    const restored=new PGlite({loadDataDir:backup});
    try { assert.equal((await restored.query("SELECT count(*)::int AS n FROM leads")).rows[0].n,1); }
    finally { await restored.close(); }
    assert.equal(await purge(pool,lead.id,"qa"),true);
    assert.equal((await db.query("SELECT details FROM leads")).rows[0].details,null);
    assert.equal(await n("consent_records"),0);
    // A production-mode receipt simulation, with no networked analytics.
    cfg.test=false;cfg.measurementApproved=true;
    const liveKey=randomUUID();
    assert.equal((await post(synthetic,liveKey)).status,201);
    assert.equal((await post(synthetic,liveKey)).status,200);
    assert.equal(await n("lead_measurement"),2);
  } finally { await close(); }
});
