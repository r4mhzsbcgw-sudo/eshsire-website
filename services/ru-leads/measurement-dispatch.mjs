import {randomUUID} from "node:crypto";
import {transaction} from "./core.mjs";

// Sends no data by itself. Provider adapter and legal approval are mandatory.
// Unknown provider outcome is quarantined, not retried blindly: neither event
// count nor successful HTTP alone proves a receiver deduplicates that event.
export async function dispatchOne(pool,{approved=false,send}={}) {
  if(!approved||typeof send!=="function")throw Error("Approved provider adapter required");
  const token=randomUUID();
  const row=await transaction(pool,async db=>(await db.query(`
    WITH next AS (
      SELECT inquiry_id,event_name FROM lead_measurement WHERE dispatch_state='pending'
      ORDER BY created_at,inquiry_id,event_name FOR UPDATE SKIP LOCKED LIMIT 1
    )
    UPDATE lead_measurement m SET dispatch_state='claimed',attempt_id=$1,claimed_at=now()
    FROM next WHERE m.inquiry_id=next.inquiry_id AND m.event_name=next.event_name
    RETURNING m.inquiry_id,m.event_name`,[token])).rows[0]);
  if(!row)return {processed:false};
  let receipt=null;
  try {
    const result=await send({event:row.event_name,eventId:row.inquiry_id+":"+row.event_name});
    if(result?.accepted===true&&typeof result.receipt==="string"&&/^[a-zA-Z0-9._:-]{1,128}$/.test(result.receipt))receipt=result.receipt;
  } catch { /* outcome may be unknown; never resend automatically */ }
  await pool.query(`UPDATE lead_measurement SET dispatch_state=$2,receipt_ref=$3,sent_at=CASE WHEN $2='sent' THEN now() ELSE NULL END
    WHERE attempt_id=$1 AND dispatch_state='claimed'`,[token,receipt?"sent":"uncertain",receipt]);
  return {processed:true,state:receipt?"sent":"uncertain"};
}

// A crashed dispatcher may have delivered a conversion. Move old claims into
// review, never return them to pending automatically.
export async function quarantineClaims(pool,{approved=false,minutes=15}={}){
  if(!approved||!Number.isSafeInteger(minutes)||minutes<1)throw Error("Approved measurement reconciliation required");
  return (await pool.query("UPDATE lead_measurement SET dispatch_state='uncertain' WHERE dispatch_state='claimed' AND claimed_at<=now()-$1*interval '1 minute' RETURNING inquiry_id",[minutes])).rows.length;
}
