import {createHmac,randomUUID} from 'node:crypto';
export const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function fingerprint(secret,payload){
  const {userAgent,attribution,...business}=payload;
  return createHmac('sha256',secret).update(JSON.stringify(business)).digest('hex');
}
export async function transaction(pool,fn){
  const db=await pool.connect();try{await db.query('BEGIN');const result=await fn(db);await db.query('COMMIT');return result;}catch(e){await db.query('ROLLBACK').catch(()=>{});throw e;}finally{db.release();}
}
// Serialized key and content-fingerprint reservations across independent pools.
// Only a committed receipt can be returned. A test record is never queued for live delivery.
export function accept(pool,{secret,payload,submissionKey,test,channels,dedupeMinutes=10}){
  const mac=fingerprint(secret,payload);
  return transaction(pool,async db=>{
    if(submissionKey){
      await db.query('INSERT INTO global_lead_keys(submission_key,fingerprint) VALUES($1,$2) ON CONFLICT DO NOTHING',[submissionKey,mac]);
      const key=(await db.query('SELECT * FROM global_lead_keys WHERE submission_key=$1 FOR UPDATE',[submissionKey])).rows[0];
      if(key.fingerprint!==mac)return {conflict:true};
      if(key.lead_id){const old=(await db.query('SELECT id,created_at,test FROM global_leads WHERE id=$1',[key.lead_id])).rows[0];return {...old,duplicate:true};}
    }
    await db.query('INSERT INTO global_lead_fingerprints(fingerprint) VALUES($1) ON CONFLICT DO NOTHING',[mac]);
    const prior=(await db.query('SELECT lead_id,expires_at>now() AS active FROM global_lead_fingerprints WHERE fingerprint=$1 FOR UPDATE',[mac])).rows[0];
    if(prior.lead_id&&prior.active){
      if(submissionKey)await db.query('UPDATE global_lead_keys SET lead_id=$2 WHERE submission_key=$1',[submissionKey,prior.lead_id]);
      const old=(await db.query('SELECT id,created_at,test FROM global_leads WHERE id=$1',[prior.lead_id])).rows[0];return {...old,duplicate:true};
    }
    const id=randomUUID();const row=(await db.query('INSERT INTO global_leads(id,payload,test) VALUES($1,$2,$3) RETURNING id,created_at,test',[id,JSON.stringify(payload),test])).rows[0];
    await db.query('UPDATE global_lead_fingerprints SET lead_id=$2,expires_at=now()+$3*interval \'1 minute\' WHERE fingerprint=$1',[mac,id,dedupeMinutes]);
    if(submissionKey)await db.query('UPDATE global_lead_keys SET lead_id=$2 WHERE submission_key=$1',[submissionKey,id]);
    if(!test)for(const channel of channels)await db.query('INSERT INTO global_lead_outbox(lead_id,channel) VALUES($1,$2)',[id,channel]);
    return {...row,duplicate:false};
  });
}
// Leased work is guarded by the lease token. Ambiguous webhook delivery is not
// automatically retried unless the receiver has an approved idempotency contract.
export async function sendNext(pool,send,{webhookIdempotent=false}={}){
  const lease=randomUUID();
  const item=(await pool.query(`WITH candidate AS (
    SELECT lead_id,channel FROM global_lead_outbox WHERE
      (status='pending' AND next_attempt_at<=now()) OR (status='leased' AND lease_until<=now())
    ORDER BY next_attempt_at FOR UPDATE SKIP LOCKED LIMIT 1
  ) UPDATE global_lead_outbox q SET status='leased',lease_id=$1,lease_until=now()+interval '5 minutes',attempts=q.attempts+1,
    first_attempt_at=coalesce(q.first_attempt_at,now()) FROM candidate c,global_leads l
    WHERE q.lead_id=c.lead_id AND q.channel=c.channel AND l.id=q.lead_id
    RETURNING q.*,l.payload,l.created_at,l.test`,[lease])).rows[0];
  if(!item)return 'empty';
  let status='review',receipt=null;
  // Resend keys have a 24h retention window; use a conservative 20h cutoff.
  // An expired lease on an unconfirmed webhook is also ambiguous.
  const within=Date.now()-new Date(item.first_attempt_at).getTime()<20*60*60*1000;
  const replaySafe=item.channel!=='webhook'||webhookIdempotent;
  if(!item.test&&item.attempts<=5&&within&&(item.attempts===1||replaySafe)){
    try{const result=await send(item,`global/${item.lead_id}/${item.channel}`);if(result.ok){status='sent';receipt=result.receipt??null;}else if(replaySafe&&item.attempts<5)status='pending';}
    catch{if(replaySafe&&item.attempts<5)status='pending';}
  }
  const updated=await pool.query(`UPDATE global_lead_outbox SET status=$3,provider_receipt=$4,lease_id=NULL,lease_until=NULL,
    next_attempt_at=now()+least(attempts*attempts,60)*interval '1 minute' WHERE lead_id=$1 AND channel=$2 AND lease_id=$5`,[item.lead_id,item.channel,status,receipt,lease]);
  return updated.rowCount===1?status:'superseded';
}
export async function health(pool){return (await pool.query("SELECT count(*) FILTER(WHERE status='review')::int AS review,count(*) FILTER(WHERE (status='pending' AND next_attempt_at<=now()) OR (status='leased' AND lease_until<=now()))::int AS due FROM global_lead_outbox")).rows[0];}
export async function cleanupGlobal(pool,days,now=new Date()){
  if(!Number.isSafeInteger(days)||days<1||days>36500)throw Error('approved_retention_required');
  const cutoff=new Date(now.getTime()-days*86400000);
  return transaction(pool,async db=>{
    const ids=(await db.query(`SELECT l.id FROM global_leads l WHERE l.created_at<$1
      AND NOT EXISTS(SELECT 1 FROM global_lead_outbox q WHERE q.lead_id=l.id AND q.status<>'sent')
      ORDER BY l.created_at FOR UPDATE OF l SKIP LOCKED LIMIT 100`,[cutoff])).rows.map(r=>r.id);
    if(!ids.length)return 0;
    await db.query('DELETE FROM global_lead_keys WHERE lead_id=ANY($1::uuid[])',[ids]);
    await db.query('DELETE FROM global_lead_fingerprints WHERE lead_id=ANY($1::uuid[])',[ids]);
    return (await db.query('DELETE FROM global_leads WHERE id=ANY($1::uuid[])',[ids])).rowCount;
  });
}
