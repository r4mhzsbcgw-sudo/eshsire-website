import { readFile } from "node:fs/promises";
import pg from "pg";
import nodemailer from "nodemailer";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { service } from "./http.mjs";
import { sendNext } from "./core.mjs";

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
if (command==="migrate") {
  if(!test&&!approved) throw new Error("Production residency approval required");
  await pool.query(await readFile(new URL("./migrations/001-init.sql",import.meta.url),"utf8"));
  await pool.end();
} else if(command==="worker") {
  if(test || !approved || e.RU_LEAD_MAIL_APPROVED!=="1") throw new Error("Real SMTP disabled");
  const mailbox=/^[a-z0-9._+-]+@eshsiregroup\.com$/i;
  if(!mailbox.test(e.SMTP_FROM??"")||!mailbox.test(e.SMTP_TO??"")||!e.SMTP_HOST||!e.SMTP_USER||!e.SMTP_PASSWORD) throw new Error("Approved company SMTP configuration required");
  const transport=nodemailer.createTransport({host:e.SMTP_HOST,port:465,secure:true,auth:{user:e.SMTP_USER,pass:e.SMTP_PASSWORD},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:20000});
  const send=x=>transport.sendMail({from:e.SMTP_FROM,to:e.SMTP_TO,subject:"Новая заявка ESHSIRE",
    messageId:"<ru-lead-"+x.inquiry_id+"@eshsiregroup.com>",
    text:["Новая заявка ESHSIRE",x.inquiry_id,x.product.toUpperCase(),new Date(x.created_at).toISOString(),origin.origin+"/admin"].join("\n")});
  const r=await sendNext(pool,send);
  if(r==="dead") console.error("lead_notification_dead");
  await pool.end();
} else if(command==="serve") {
  const noticeText=e.RU_LEAD_NOTICE_FILE ? await readFile(e.RU_LEAD_NOTICE_FILE,"utf8") : "";
  const cfg={origin:origin.origin,test,intake:test || (approved&&!!noticeText&&!!e.RU_LEAD_NOTICE_VERSION&&!!e.RU_LEAD_BASIS),
    notice:e.RU_LEAD_NOTICE_VERSION??"synthetic-v1",basis:e.RU_LEAD_BASIS??"synthetic-only",noticeText,
    requiresConsent:e.RU_LEAD_REQUIRES_CONSENT==="1",digestKey:secret("RU_LEAD_DIGEST_KEY"),rateKey:secret("RU_LEAD_RATE_KEY"),
    trustPrivateProxy:!test&&e.RU_LEAD_PRIVATE_PROXY==="1",admin:approved&&e.RU_LEAD_ADMIN_APPROVED==="1"&&!!(e.OIDC_ISSUER&&e.OIDC_JWKS_URL&&e.OIDC_AUDIENCE),
    detailsApproved:approved&&e.RU_LEAD_DETAILS_APPROVED==="1",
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
  server.listen(Number(e.RU_LEAD_PORT??3195),"127.0.0.1");
} else throw new Error("Use migrate, serve or worker");
