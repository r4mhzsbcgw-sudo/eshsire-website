import { createHmac, randomUUID } from "node:crypto";

// Include every validated field that affects the provider message. Exclude the
// transient browser UA. A changed order request must not reuse the first receipt.
export function fingerprint(payload, secret) {
  const fields=["name","company","email","whatsapp","country","productInterest","quantity","targetPort","oemNeeded","targetPrice","customerType","message","locale","sourcePage"];
  return createHmac("sha256",secret).update(JSON.stringify(fields.map(k=>payload[k]??""))).digest("hex");
}

export function receiptLedger(db) {
  return {
    async maintain() {
      const r=await db.query("SELECT purged,ambiguous FROM public.global_inquiry_maintenance()");
      return {purged:Number(r.rows[0].purged),ambiguous:Number(r.rows[0].ambiguous)};
    },
    /** @returns {Promise<{status:"reserved",id:string,createdAt:string,token:string}|{status:"duplicate",id:string,createdAt:string}|{status:"pending"}>} */
    async reserve(key) {
      const id=randomUUID(), token=randomUUID();
      const sql=`INSERT INTO public.global_inquiry_receipts(fingerprint,inquiry_id,lease_token,lease_until)
        VALUES($1,$2,$3,clock_timestamp()+interval '2 minutes')
        ON CONFLICT(fingerprint) DO UPDATE SET lease_token=EXCLUDED.lease_token,lease_until=EXCLUDED.lease_until
        WHERE global_inquiry_receipts.state='pending'
          AND global_inquiry_receipts.lease_until<=clock_timestamp()
          AND global_inquiry_receipts.created_at>clock_timestamp()-interval '23 hours'
        RETURNING inquiry_id,created_at`;
      const r=await db.query(sql,[key,id,token]);
      if(r.rows.length) return {status:"reserved",id:r.rows[0].inquiry_id,createdAt:new Date(r.rows[0].created_at).toISOString(),token};
      const prior=(await db.query("SELECT inquiry_id,created_at,state FROM public.global_inquiry_receipts WHERE fingerprint=$1",[key])).rows[0];
      return prior?.state==="accepted"?{status:"duplicate",id:prior.inquiry_id,createdAt:new Date(prior.created_at).toISOString()}:{status:"pending"};
    },
    async accept(key,token,providerReceipt) {
      if(typeof providerReceipt!=="string"||!/^[A-Za-z0-9_-]{1,160}$/.test(providerReceipt)) return false;
      const r=await db.query(`UPDATE public.global_inquiry_receipts SET state='accepted',accepted_at=clock_timestamp(),provider_receipt=$3
        WHERE fingerprint=$1 AND lease_token=$2 AND state='pending' RETURNING inquiry_id`,[key,token,providerReceipt]);
      return r.rows.length===1;
    },
    async retry(key,token) {
      await db.query("UPDATE public.global_inquiry_receipts SET lease_until=clock_timestamp() WHERE fingerprint=$1 AND lease_token=$2 AND state='pending'",[key,token]);
    },
  };
}

// This is the only durable delivery path. The DB receives the keyed digest and
// provider acknowledgement; customer data exists only in this invocation and
// the already-approved email channel. Dependencies allow isolated QA with no mail.
/** @returns {Promise<import("./process").ProcessResult>} */
export async function deliverWithLedger({ledger,secret,payload,fingerprintPayload=payload,test,makeLead,sendAdmin,sendCustomer}) {
  const key=fingerprint(fingerprintPayload,secret);
  const reservation=await ledger.reserve(key);
  if(reservation.status==="pending")return {ok:false,reason:"delivery_failed"};
  const lead=makeLead(reservation.id,reservation.createdAt);
  if(reservation.status==="duplicate")return {ok:true,lead,duplicate:true,adminEmail:false,webhook:false,durable:true,test};
  const mail=await sendAdmin(lead,"global-admin/"+lead.id);
  if(!mail.ok||!mail.messageId){await ledger.retry(key,reservation.token);return {ok:false,reason:"delivery_failed"};}
  if(!await ledger.accept(key,reservation.token,mail.messageId))return {ok:false,reason:"delivery_failed"};
  // Once admin receipt is committed, customer confirmation must not turn a
  // confirmed inquiry into a false failure. Test fixtures never get confirmation.
  if(!test)try{await sendCustomer(lead,"global-customer/"+lead.id);}catch{console.warn("[inquiries] customer confirmation unsuccessful");}
  return {ok:true,lead,adminEmail:true,webhook:false,durable:true,test};
}

let pool;
export async function productionLedger() {
  if(process.env.VERCEL_ENV!=="production"||process.env.ESHSIRE_RU_MIRROR==="1")throw Error("Global receipt ledger unavailable outside global production");
  const dsn=process.env.GLOBAL_INQUIRY_DATABASE_URL;
  const secret=process.env.GLOBAL_INQUIRY_HMAC_KEY;
  if(!dsn||!secret||Buffer.byteLength(secret)<32) throw Error("Global receipt ledger not configured");
  const url=new URL(dsn);
  if(!["postgres:","postgresql:"].includes(url.protocol)||url.searchParams.has("sslmode")||url.searchParams.has("sslcert")||url.searchParams.has("sslkey")||url.searchParams.has("sslrootcert")) throw Error("Invalid TLS DSN; configure certificate validation in the driver");
  if(!pool) {
    const {default:pg}=await import("pg");
    pool=new pg.Pool({connectionString:dsn,ssl:{rejectUnauthorized:true},connectionTimeoutMillis:12000,max:2,query_timeout:12000});
    pool.on("error",()=>console.error("[inquiries] receipt ledger pool error"));
  }
  return {ledger:receiptLedger(pool),secret};
}
