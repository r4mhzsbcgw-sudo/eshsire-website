import { createHmac, randomUUID } from "node:crypto";

export const statuses = ["NEW","CONTACTED","QUOTED","SAMPLE_SENT","NEGOTIATING","WON","LOST"];
import lvt from "./lvt-options.json" with { type: "json" };
import { productIds } from "./products.mjs";

export const thicknesses = lvt.thicknesses;
export const layers = [...lvt.wearLayerExamples,"custom"];
export const installations = lvt.installations.map(({id})=>id);
export const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const hmac = (key, data) => createHmac("sha256",key).update(data).digest("hex");

export function validate(body, cfg) {
  if (!body || typeof body !== "object" || Array.isArray(body) || body.website || body.acknowledged !== true ||
      (cfg.requiresConsent && body.consent !== true) || !productIds.includes(body.product)) return null;
  const fields = {name:100,company:160,country:80,contact:254,destination:100,quantity:100,notes:1500};
  const d = {};
  for (const [key,max] of Object.entries(fields)) {
    if (typeof body[key] !== "string" || body[key].length > max) return null;
    d[key] = body[key].trim();
  }
  d.country=d.country.toUpperCase();
  if (!d.company || !/^[A-Z]{2}$/.test(d.country) || !d.contact || !["email","phone","whatsapp"].includes(body.channel)) return null;
  if (body.channel === "email" ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.contact) : !/^\+?[0-9 ()-]{8,24}$/.test(d.contact) || !/^\d{8,15}$/.test(d.contact.replace(/\D/g,""))) return null;
  d.channel = body.channel;
  // Separate optional analytics choice, stored with the accepted local record;
  // privacy notice acknowledgement is not analytics consent.
  d.analyticsConsent = cfg.measurementApproved === true && body.analyticsConsent === true;
  for (const [key,values] of Object.entries({thickness:thicknesses,layer:layers,installation:installations})) {
    if (!body[key]) continue;
    if (body.product !== "lvt" || !values.includes(body[key])) return null;
    d[key] = body[key];
  }
  return {product:body.product,country:d.country,details:d,consent:cfg.requiresConsent === true && body.consent === true};
}

export async function transaction(pool, operation) {
  const db = await pool.connect();
  try {
    await db.query("BEGIN");
    const result = await operation(db);
    await db.query("COMMIT");
    return result;
  } catch (error) {
    await db.query("ROLLBACK").catch(() => {});
    throw error;
  } finally { db.release(); }
}

export function saveLead(pool, cfg, key, lead) {
  return transaction(pool, async db => {
    const mac = hmac(cfg.digestKey, JSON.stringify(lead));
    const id = randomUUID();
    const inserted = await db.query("INSERT INTO leads(inquiry_id,submission_key,payload_mac,product,country,details) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(submission_key) DO NOTHING RETURNING inquiry_id",
      [id,key,mac,lead.product,lead.country,JSON.stringify(lead.details)]);
    if (!inserted.rows.length) {
      const prior = (await db.query("SELECT inquiry_id,payload_mac FROM leads WHERE submission_key=$1",[key])).rows[0];
      return prior?.payload_mac === mac ? {id:prior.inquiry_id,firstReceipt:false} : null;
    }
    await db.query("INSERT INTO consent_records VALUES($1,$2,$3,$4,now())",[id,cfg.notice,cfg.basis,lead.consent]);
    await db.query("INSERT INTO lead_events(inquiry_id,kind,status) VALUES($1,'intake','NEW')",[id]);
    await db.query("INSERT INTO notification_outbox(inquiry_id) VALUES($1)",[id]);
    const markedTest=[lead.details.name,lead.details.company,lead.details.notes].some(value=>/^\s*\[TEST\]/i.test(value??""))||
      (lead.details.channel==="email"&&(/@(?:[^@]+\.)?(?:invalid|test|example|localhost)$/i.test(lead.details.contact??"")||/@(?:[^@]+\.)?example\.(?:com|net|org)$/i.test(lead.details.contact??"")));
    if (!cfg.test && cfg.measurementApproved && lead.details.analyticsConsent === true && !markedTest) {
      // Durable first-commit intents only. No external account, identifier or
      // impression is sent by this service before the accounting path is approved.
      await db.query("INSERT INTO lead_measurement(inquiry_id,event_name) VALUES($1,'generate_lead'),($1,'lead_submit_success')",[id]);
    }
    return {id,firstReceipt:true};
  });
}

export async function quota(pool,key,max=10) {
  const now = Math.floor(Date.now()/600000)*600000;
  const r = await pool.query("INSERT INTO intake_quota VALUES($1,$2,1) ON CONFLICT(bucket,window_start) DO UPDATE SET hits=least(intake_quota.hits+1,1000000) RETURNING hits",[key,new Date(now)]);
  return r.rows[0].hits <= max;
}

export async function cleanupQuota(pool, approvedMinutes, now=new Date()) {
  if (!Number.isSafeInteger(approvedMinutes) || approvedMinutes < 1) throw new Error("Approved quota retention required");
  // Keep the active fixed window even when a shorter policy is approved.
  const active=Math.floor(now.getTime()/600000)*600000;
  const cutoff=new Date(Math.min(active,now.getTime()-approvedMinutes*60000));
  return (await pool.query("DELETE FROM intake_quota WHERE window_start < $1",[cutoff])).rowCount;
}

export async function drain(pool, send, maxJobs, safeRetry) {
  const outcome={sent:0,pending:0,dead:0,superseded:0};
  for(let i=0;i<maxJobs;i++){
    const result=await sendNext(pool,send,6,safeRetry);
    if(result==="empty") break;
    outcome[result]++;
  }
  return outcome;
}

export async function queueHealth(pool) {
  return (await pool.query(`SELECT
    count(*) FILTER (WHERE status='dead')::int AS dead,
    count(*) FILTER (WHERE (status='pending' AND next_attempt_at<=now()) OR (status='leased' AND lease_until<=now()))::int AS due
    FROM notification_outbox`)).rows[0];
}

export async function sendNext(pool, send, retries=6, safeRetry) {
  // A live SMTP lease may already have sent; never reclaim it for a repeat send.
  if(safeRetry) await pool.query("UPDATE notification_outbox SET status='dead',lease_id=NULL,lease_until=NULL,last_error_code='delivery_uncertain' WHERE status='leased' AND lease_until<=now()");
  const lease = randomUUID();
  const item = (await pool.query(`
    WITH candidate AS (
      SELECT o.inquiry_id FROM notification_outbox o JOIN leads l USING(inquiry_id)
      WHERE l.deleted_at IS NULL AND ((o.status='pending' AND o.next_attempt_at<=now()) OR (NOT $2::boolean AND o.status='leased' AND o.lease_until<=now()))
      ORDER BY o.next_attempt_at FOR UPDATE OF o SKIP LOCKED LIMIT 1
    ) UPDATE notification_outbox o SET status='leased',lease_id=$1,lease_until=now()+interval '5 minutes',attempts=o.attempts+1
    FROM candidate c, leads l WHERE o.inquiry_id=c.inquiry_id AND l.inquiry_id=c.inquiry_id
    RETURNING o.inquiry_id,o.attempts,l.created_at`,[lease,!!safeRetry])).rows[0];
  if (!item) return "empty";
  let result = "dead", errorCode="delivery_rejected";
  if (item.attempts <= retries) {
    try { await send(item); result = "sent"; }
    catch(error) {
      if(safeRetry&&!safeRetry(error)) errorCode="delivery_uncertain";
      else if(item.attempts < retries) result = "pending";
    }
  }
  const next = new Date(Date.now()+Math.min(21600000,30000*2**item.attempts)+Math.random()*15000);
  const done = await pool.query("UPDATE notification_outbox SET status=$2,next_attempt_at=$3,lease_id=NULL,lease_until=NULL,last_error_code=$4,sent_at=CASE WHEN $2='sent' THEN now() END WHERE inquiry_id=$1 AND lease_id=$5 AND status='leased' RETURNING status",
    [item.inquiry_id,result,next,result==="sent"?null:errorCode,lease]);
  return done.rows[0]?.status ?? "superseded";
}

export async function purge(pool,id,actor) {
  return transaction(pool,async db=>{
    const r=await db.query("UPDATE leads SET details=NULL,payload_mac=NULL,country='',deleted_at=now() WHERE inquiry_id=$1 AND deleted_at IS NULL RETURNING inquiry_id",[id]);
    if (!r.rows.length) return false;
    await db.query("UPDATE lead_events SET note=NULL WHERE inquiry_id=$1",[id]);
    await db.query("DELETE FROM consent_records WHERE inquiry_id=$1",[id]);
    await db.query("DELETE FROM lead_measurement WHERE inquiry_id=$1",[id]);
    await db.query("UPDATE notification_outbox SET status='cancelled',lease_id=NULL,lease_until=NULL WHERE inquiry_id=$1",[id]);
    await db.query("INSERT INTO admin_access_logs(actor,inquiry_id,action) VALUES($1,$2,'purge')",[actor,id]);
    return true;
  });
}
