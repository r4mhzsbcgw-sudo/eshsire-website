import { readFile } from "node:fs/promises";
import pg from "pg";
import nodemailer from "nodemailer";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { service } from "./http.mjs";
import { cleanupQuota, drain, queueHealth, transaction } from "./core.mjs";

const e=process.env;
const test=e.RU_LEAD_MODE === "synthetic";
const approved=e.RU_LEAD_LEGAL_APPROVED === "1" && e.RU_LEAD_RESIDENCY_APPROVED === "1";
const secret=(name)=>{const v=e[name];if(!v||v.length<32) throw new Error(name+" must contain at least 32 characters");return v;};
const origin=new URL(e.RU_LEAD_ORIGIN ?? "http://127.0.0.1:3195");
if(origin.pathname!=="/" || origin.search || origin.hash || origin.username || origin.password ||
  (origin.protocol!=="https:" && !(test && origin.protocol==="http:" && origin.hostname==="127.0.0.1"))) throw new Error("Invalid RU_LEAD_ORIGIN");
if(!e.DATABASE_URL) throw new Error("DATABASE_URL required");
const dbUrl=new URL(e.DATABASE_URL);
if(!test&&(!e.PG_CA_FILE||dbUrl.search)) throw new Error("Production requires a database CA file and a DSN without query overrides");
if(test&&!["127.0.0.1","localhost","postgres"].includes(dbUrl.hostname)) throw new Error("Synthetic mode requires an isolated local database");
const pool=new pg.Pool({connectionString:dbUrl.href,connectionTimeoutMillis:3000,
  ssl:test?undefined:{rejectUnauthorized:true,ca:await readFile(e.PG_CA_FILE,"utf8")}});
pool.on("error",()=>console.error("lead_db_pool_error"));
const command=process.argv[2];
const integer=(name,max)=>{
  const v=Number(e[name]);
  if(!Number.isSafeInteger(v)||v<1||v>max) throw new Error("Missing or invalid "+name);
  return v;
};
if (command==="migrate") {
  if(!test&&!approved) throw new Error("Production residency approval required");
  await transaction(pool,async db=>{
    await db.query("SELECT pg_advisory_xact_lock(7427913)");
    await db.query("CREATE TABLE IF NOT EXISTS ru_schema_migrations(version text PRIMARY KEY,applied_at timestamptz NOT NULL DEFAULT now())");
    for(const version of ["001-init.sql","002-quote-categories.sql","003-measurement-dispatch.sql","004-aligned-quote-categories.sql"]){
      if((await db.query("SELECT version FROM ru_schema_migrations WHERE version=$1",[version])).rows.length)continue;
      const sql=(await readFile(new URL("./migrations/"+version,import.meta.url),"utf8")).replace(/^\s*BEGIN;|COMMIT;\s*$/g,"");
      // The 004 constraint supersedes 002. A pre-existing independent DB may
      // already have been initialized through compose; don't temporarily narrow it.
      if(version!=="002-quote-categories.sql")await db.query(sql);
      await db.query("INSERT INTO ru_schema_migrations(version) VALUES($1)",[version]);
    }
  });
  await pool.end();
} else if(command==="worker") {
  if(test || !approved || e.RU_LEAD_MAIL_APPROVED!=="1") throw new Error("Real SMTP disabled");
  const mailbox=/^[a-z0-9._+-]+@eshsiregroup\.com$/i;
  if(!mailbox.test(e.SMTP_FROM??"")||!mailbox.test(e.SMTP_TO??"")||!e.SMTP_HOST||!e.SMTP_USER||!e.SMTP_PASSWORD) throw new Error("Approved company SMTP configuration required");
  const transport=nodemailer.createTransport({host:e.SMTP_HOST,port:465,secure:true,auth:{user:e.SMTP_USER,pass:e.SMTP_PASSWORD},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000});
  const send=async x=>{try{const result=await transport.sendMail({from:e.SMTP_FROM,to:e.SMTP_TO,subject:"Новая заявка ESHSIRE",
    messageId:"<ru-lead-"+x.inquiry_id+"@eshsiregroup.com>",
    text:["Новая заявка ESHSIRE",x.inquiry_id,x.product.toUpperCase(),new Date(x.created_at).toISOString(),origin.origin+"/admin"].join("\n")});if(!result.accepted?.length)throw Error("smtp_receipt_missing");}catch(err){const error=new Error("smtp_delivery_failed");error.definitelyNotAccepted=Number(err?.responseCode)>=400&&Number(err?.responseCode)<500;throw error;}};
  try {
    const batch=integer("RU_LEAD_WORKER_BATCH",100);
    const backlog=integer("RU_LEAD_BACKLOG_ALERT_COUNT",1000000);
    const r=await drain(pool,send,batch,{safeReplay:false});
    const health=await queueHealth(pool);
    console.info(JSON.stringify({event:"ru_lead_queue",...r,due:health.due,deadTotal:health.dead}));
    if(health.dead>0||health.due>=backlog||r.pending>0) {console.error("ru_lead_queue_alert");process.exitCode=1;}
  } catch { console.error("ru_lead_worker_failure"); process.exitCode=1; }
  finally { await pool.end(); }
} else if(command==="maintenance") {
  if(test || !approved || e.RU_LEAD_QUOTA_RETENTION_APPROVED!=="1") throw new Error("Approved RU quota retention required");
  try { console.info(JSON.stringify({event:"ru_lead_quota_cleanup",deleted:await cleanupQuota(pool,integer("RU_LEAD_QUOTA_RETENTION_MINUTES",Number.MAX_SAFE_INTEGER/60000))})); }
  catch { console.error("ru_lead_quota_cleanup_failure"); process.exitCode=1; }
  finally { await pool.end(); }
} else if(command==="serve") {
  const noticeApproved=approved && e.RU_LEAD_NOTICE_APPROVED==="1" && /^[a-zA-Z0-9._-]{1,80}$/.test(e.RU_LEAD_NOTICE_VERSION??"");
  const noticeText=noticeApproved&&e.RU_LEAD_NOTICE_FILE ? (await readFile(e.RU_LEAD_NOTICE_FILE,"utf8")).trim() : "";
  const mailbox=/^[a-z0-9._+-]+@eshsiregroup\.com$/i;
  const quotaMinutes=Number(e.RU_LEAD_QUOTA_RETENTION_MINUTES);
  const operational=approved&&e.RU_LEAD_STORAGE_APPROVED==="1"&&e.RU_LEAD_MAIL_APPROVED==="1"&&e.RU_LEAD_BACKUP_APPROVED==="1"&&e.RU_LEAD_OPERATOR_APPROVED==="1"&&e.RU_LEAD_ADMIN_APPROVED==="1"&&e.RU_LEAD_QUOTA_RETENTION_APPROVED==="1"&&Number.isSafeInteger(quotaMinutes)&&quotaMinutes>0&&!!(e.OIDC_ISSUER&&e.OIDC_JWKS_URL&&e.OIDC_AUDIENCE&&e.SMTP_HOST&&e.SMTP_USER&&e.SMTP_PASSWORD)&&mailbox.test(e.SMTP_FROM??"")&&mailbox.test(e.SMTP_TO??"");
  const cfg={origin:origin.origin,test,intake:test || (operational&&noticeApproved&&e.RU_LEAD_INTAKE_ENABLED==="1"&&!!noticeText&&!!e.RU_LEAD_BASIS),
    notice:e.RU_LEAD_NOTICE_VERSION??"synthetic-v1",basis:e.RU_LEAD_BASIS??"synthetic-only",noticeText,noticeApproved,
    requiresConsent:e.RU_LEAD_REQUIRES_CONSENT==="1",digestKey:secret("RU_LEAD_DIGEST_KEY"),rateKey:secret("RU_LEAD_RATE_KEY"),
    trustPrivateProxy:!test&&e.RU_LEAD_PRIVATE_PROXY==="1",admin:approved&&e.RU_LEAD_ADMIN_APPROVED==="1"&&!!(e.OIDC_ISSUER&&e.OIDC_JWKS_URL&&e.OIDC_AUDIENCE),
    detailsApproved:approved&&e.RU_LEAD_DETAILS_APPROVED==="1",recoveryApproved:approved&&e.RU_LEAD_MAIL_APPROVED==="1"&&e.RU_LEAD_RECOVERY_APPROVED==="1",
    measurementApproved:approved&&e.RU_LEAD_MEASUREMENT_APPROVED==="1"};
  const keys=cfg.admin?createRemoteJWKSet(new URL(e.OIDC_JWKS_URL)):null;
  if(keys&&new URL(e.OIDC_JWKS_URL).protocol!=="https:") throw new Error("OIDC JWKS must use HTTPS");
  const authorise=async header=>{
    if(!keys||!header?.startsWith("Bearer ")) return null;
    try {
      const {payload:p}=await jwtVerify(header.slice(7),keys,{issuer:e.OIDC_ISSUER,audience:e.OIDC_AUDIENCE,algorithms:["RS256","ES256"],maxTokenAge:"900s",requiredClaims:["exp","sub"]});
      return typeof p.sub==="string"&&Array.isArray(p.amr)&&p.amr.includes("mfa")?p.sub:null;
    }catch{return null;}
  };
  const server=service(pool,cfg,authorise);
  server.requestTimeout=20000;server.headersTimeout=10000;
  const bind=e.RU_LEAD_BIND_HOST??"127.0.0.1";
  if(!["127.0.0.1","0.0.0.0"].includes(bind)) throw Error("Invalid RU_LEAD_BIND_HOST");
  if(bind==="0.0.0.0"&&!test&&e.RU_LEAD_PRIVATE_PROXY!=="1") throw Error("Container ingress requires approved private proxy");
  server.listen(Number(e.RU_LEAD_PORT??3195),bind);
} else throw new Error("Use migrate, serve, worker or maintenance");
