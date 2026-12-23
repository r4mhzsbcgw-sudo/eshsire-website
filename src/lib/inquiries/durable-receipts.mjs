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
      const sql=`INSERT INTO global_inquiry_receipts(fingerprint,inquiry_id,lease_token,lease_until)
        VALUES($1,$2,$3,clock_timestamp()+interval '2 minutes')
        ON CONFLICT(fingerprint) DO UPDATE SET lease_token=EXCLUDED.lease_token,lease_until=EXCLUDED.lease_until
        WHERE global_inquiry_receipts.state='pending'
          AND global_inquiry_receipts.lease_until<=clock_timestamp()
          AND global_inquiry_receipts.created_at>clock_timestamp()-interval '23 hours'
        RETURNING inquiry_id,created_at`;
      const r=await db.query(sql,[key,id,token]);
      if(r.rows.length) return {status:"reserved",id:r.rows[0].inquiry_id,createdAt:new Date(r.rows[0].created_at).toISOString(),token};
      const prior=(await db.query("SELECT inquiry_id,created_at,state FROM global_inquiry_receipts WHERE fingerprint=$1",[key])).rows[0];
      return prior?.state==="accepted"?{status:"duplicate",id:prior.inquiry_id,createdAt:new Date(prior.created_at).toISOString()}:{status:"pending"};
    },
    async accept(key,token,providerReceipt) {
      if(!providerReceipt) return false;
      const r=await db.query(`UPDATE global_inquiry_receipts SET state='accepted',accepted_at=clock_timestamp(),provider_receipt=$3
        WHERE fingerprint=$1 AND lease_token=$2 AND state='pending' RETURNING inquiry_id`,[key,token,providerReceipt]);
      return r.rows.length===1;
    },
    async retry(key,token) {
      await db.query("UPDATE global_inquiry_receipts SET lease_until=clock_timestamp() WHERE fingerprint=$1 AND lease_token=$2 AND state='pending'",[key,token]);
    },
  };
}

let pool;
export async function productionLedger() {
  const dsn=process.env.GLOBAL_INQUIRY_DATABASE_URL;
  const secret=process.env.GLOBAL_INQUIRY_HMAC_KEY;
  if(!dsn||!secret||secret.length<32) throw Error("Global receipt ledger not configured");
  const url=new URL(dsn);
  if(!["postgres:","postgresql:"].includes(url.protocol)||url.searchParams.has("sslmode")||url.searchParams.has("sslcert")||url.searchParams.has("sslkey")||url.searchParams.has("sslrootcert")) throw Error("Invalid TLS DSN; configure certificate validation in the driver");
  if(!pool) {
    const {default:pg}=await import("pg");
    pool=new pg.Pool({connectionString:dsn,ssl:{rejectUnauthorized:true},connectionTimeoutMillis:12000,max:2,query_timeout:12000});
    pool.on("error",()=>console.error("[inquiries] receipt ledger pool error"));
  }
  return {ledger:receiptLedger(pool),secret};
}
