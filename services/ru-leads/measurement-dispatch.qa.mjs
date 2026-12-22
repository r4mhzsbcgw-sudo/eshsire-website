import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {randomUUID} from "node:crypto";
import {fixture,synthetic} from "./test.mjs";
import {saveLead,validate} from "./core.mjs";
import {dispatchOne,quarantineClaims} from "./measurement-dispatch.mjs";
const {db,pool,cfg,close}=await fixture();
try {
  await db.exec(await readFile(new URL("./migrations/003-measurement-dispatch.sql",import.meta.url),"utf8"));
  const lead=await saveLead(pool,cfg,randomUUID(),validate(synthetic,cfg));
  assert.equal((await db.query("SELECT count(*) FROM lead_measurement")).rows[0].count,0);
  // Intent rows are inserted in this isolated fixture only, to exercise the
  // dispatch state machine without any provider or real lead information.
  await db.query("INSERT INTO lead_measurement(inquiry_id,event_name) VALUES($1,'generate_lead'),($1,'lead_submit_success')",[lead.id]);
  await assert.rejects(dispatchOne(pool,{send:async()=>{throw Error("must not send")}}));
  const seen=[];
  const a=await dispatchOne(pool,{approved:true,send:async event=>{seen.push(event);return {accepted:true,receipt:"fixture-receipt"}}});
  const b=await dispatchOne(pool,{approved:true,send:async event=>{seen.push(event);throw Error("fixture timeout")}});
  assert.deepEqual([a.state,b.state],["sent","uncertain"]);
  assert.deepEqual(await dispatchOne(pool,{approved:true,send:async()=>{throw Error("retry bug")}}),{processed:false});
  assert.equal(new Set(seen.map(x=>x.eventId)).size,2);
  await db.query("UPDATE lead_measurement SET dispatch_state='claimed',claimed_at=now()-interval '30 minutes' WHERE dispatch_state='uncertain'");
  await assert.rejects(quarantineClaims(pool));assert.equal(await quarantineClaims(pool,{approved:true}),1);
  assert.deepEqual(await dispatchOne(pool,{approved:true,send:async()=>{throw Error('uncertain replay')}}),{processed:false});
  console.log("Measurement fixture: approved-only claim, success receipt and uncertain outcome quarantine passed; no network");
}finally{await close();}
