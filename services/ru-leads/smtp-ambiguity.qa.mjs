import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {fixture,synthetic} from "./test.mjs";
import {sendNext} from "./core.mjs";
const {db,pool,cfg,close}=await fixture();
const post=()=>fetch(cfg.origin+"/api/leads",{method:"POST",headers:{Origin:cfg.origin,"Content-Type":"application/json","Idempotency-Key":randomUUID()},body:JSON.stringify(synthetic)});
const retryable=e=>e.message==="explicit rejection";
try {
  assert.equal((await post()).status,201);
  assert.equal(await sendNext(pool,async()=>{throw Error("SMTP outcome unknown")},6,retryable),"dead");
  assert.equal((await db.query("SELECT last_error_code FROM notification_outbox")).rows[0].last_error_code,"delivery_uncertain");
  assert.equal((await post()).status,201);
  assert.equal(await sendNext(pool,async()=>{throw Error("explicit rejection")},6,retryable),"pending");
  await db.query("UPDATE notification_outbox SET status='leased',lease_until=now()-interval '1 minute' WHERE status='pending'");
  let deliveries=0;
  assert.equal(await sendNext(pool,async()=>{deliveries++},6,retryable),"empty");
  assert.equal(deliveries,0);
  assert.equal(Number((await db.query("SELECT count(*) FROM notification_outbox WHERE last_error_code='delivery_uncertain'")).rows[0].count),2);
  console.log("SMTP ambiguity quarantined; temporary rejection retryable; expired lease not replayed");
} finally {await close()}
