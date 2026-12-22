import { createServer } from "node:http";
import { hmac, quota, validate, saveLead, purge, statuses, transaction, uuid } from "./core.mjs";
import { formPage, portalPage, browserScript, portalScript } from "./pages.mjs";
import policy from "./privacy.json" with { type: "json" };
import { productIds } from "./products.mjs";

async function readJson(req) {
  if (req.headers["content-type"]?.split(";")[0] !== "application/json") return null;
  let size=0; const parts=[];
  for await (const part of req) {
    size+=part.length;
    if (size>18000) return null;
    parts.push(part);
  }
  try { return JSON.parse(Buffer.concat(parts)); } catch { return null; }
}

export function service(pool,cfg,verifyAdmin=async()=>null) {
  return createServer(async (req,res)=>{
    res.setHeader("Cache-Control","no-store");
    res.setHeader("X-Robots-Tag","noindex, nofollow");
    res.setHeader("Referrer-Policy","no-referrer");
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'");
    const json=(code,val)=>res.writeHead(code,{"Content-Type":"application/json; charset=utf-8"}).end(JSON.stringify(val));
    const error=(status,code)=>json(status,{ok:false,code});
    const html=(s,t="text/html")=>res.writeHead(200,{"Content-Type":t+"; charset=utf-8"}).end(s);
    const origin=req.headers.origin;
    // POST admission requires an exact configured browser origin; no credentialed CORS.
    const match=origin===cfg.origin;
    if(match) {
      res.setHeader("Vary","Origin");
      res.setHeader("Access-Control-Allow-Origin",origin);
    }
    try {
      const u=new URL(req.url,cfg.origin);
      if(req.method==="GET" && u.pathname==="/ready") {
        if(!cfg.intake || cfg.test || !cfg.noticeApproved || !cfg.noticeText) return json(503,{ready:false});
        try {
          await pool.query("SELECT 1 FROM leads, notification_outbox LIMIT 0");
          return json(200,{ready:true});
        } catch { return json(503,{ready:false}); }
      }
      if(req.method==="GET" && u.pathname==="/") return html(formPage(cfg,u.searchParams.get("product")));
      if(req.method==="GET" && u.pathname==="/privacy") {
        const publish = !cfg.test && cfg.noticeApproved && cfg.noticeText;
        return html(publish ? cfg.notice+"\n\n"+cfg.noticeText : policy.pendingVersion+"\n\n"+policy.pendingMessage,"text/plain");
      }
      if(req.method==="GET" && u.pathname==="/form.js") return html(browserScript,"text/javascript");
      if(req.method==="GET" && u.pathname==="/admin.js") return html(portalScript,"text/javascript");
      if(u.pathname==="/api/leads") {
        if(!match) return error(403,"origin");
        if(req.method==="OPTIONS"){
          res.setHeader("Access-Control-Allow-Methods","POST");
          res.setHeader("Access-Control-Allow-Headers","Content-Type, Idempotency-Key");
          return res.writeHead(204).end();
        }
        if(req.method!=="POST") return error(405,"method");
        if(!cfg.intake) return error(503,"closed");
        const key=req.headers["idempotency-key"];
        if(typeof key!=="string" || !uuid.test(key)) return error(400,"invalid");
        // A short-lived keyed hash, never a raw address. Use the proxy header
        // only behind a private listener whose ingress overwrites that header.
        const ip=cfg.trustPrivateProxy ? req.headers["x-internal-client-ip"] : req.socket.remoteAddress;
        if(!await quota(pool,hmac(cfg.rateKey,String(ip ?? "unknown")),cfg.rateLimit??10)) return error(429,"rate");
        const data=validate(await readJson(req),cfg);
        if(!data) return error(400,"invalid");
        const saved=await saveLead(pool,cfg,key,data);
        if(!saved) return error(409,"conflict");
        return json(saved.firstReceipt?201:200,{ok:true,stored:true,notificationQueued:true,test:cfg.test,...saved});
      }
      if (u.pathname==="/admin" || u.pathname.startsWith("/admin/")) {
        if(!cfg.admin) return error(404,"missing");
        if(req.method!=="GET" && !match) return error(403,"origin");
        const subject=await verifyAdmin(req.headers.authorization);
        if(!subject) return error(401,"auth");
        const user=(await pool.query("SELECT role,details_allowed FROM admin_users WHERE subject=$1 AND active",[subject])).rows[0];
        if (!user) return error(403,"role");
        const mayRead=cfg.detailsApproved && user.details_allowed;
        const log=(action,id=null,db=pool)=>db.query("INSERT INTO admin_access_logs(actor,inquiry_id,action) VALUES($1,$2,$3)",[subject,id,action]);
        if(req.method==="GET" && u.pathname==="/admin") return html(portalPage);
        if(req.method==="GET" && u.pathname==="/admin/leads") {
          const product=u.searchParams.get("product") || null, country=u.searchParams.get("country") || null, date=u.searchParams.get("from") || null;
          if((product&&!productIds.includes(product))||(country&&!/^[A-Z]{2}$/.test(country))||(date&&!/^\d{4}-\d{2}-\d{2}$/.test(date))) return error(400,"filter");
          const r=await pool.query("SELECT inquiry_id,product,country,created_at,status FROM leads WHERE deleted_at IS NULL AND ($1::text IS NULL OR product=$1) AND ($2::text IS NULL OR country=$2) AND ($3::date IS NULL OR created_at >= $3::date) ORDER BY created_at DESC LIMIT 100",[product,country,date]);
          await log("list");
          return json(200,r.rows);
        }
        if(u.pathname==="/admin/export") return error(403,"export_disabled");
        const id=u.pathname.match(/^\/admin\/leads\/([^/]+)$/)?.[1];
        const retryId=u.pathname.match(/^\/admin\/outbox\/([^/]+)\/retry$/)?.[1];
        if(req.method==="POST" && retryId && uuid.test(retryId)) {
          if(user.role!=="manager" || !cfg.recoveryApproved) return error(403,"role");
          const retry=await transaction(pool,async db=>{
            const r=await db.query("UPDATE notification_outbox o SET status='pending',attempts=0,next_attempt_at=now(),last_error_code=NULL FROM leads l WHERE o.inquiry_id=$1 AND l.inquiry_id=o.inquiry_id AND l.deleted_at IS NULL AND o.status='dead' AND o.last_error_code IS DISTINCT FROM 'delivery_uncertain' RETURNING o.inquiry_id",[retryId]);
            if(r.rows.length) await log("outbox_requeue",retryId,db);
            return r.rows.length>0;
          });
          return retry ? json(200,{ok:true}) : error(409,"not_retryable");
        }
        if(!id || !uuid.test(id)) return error(404,"missing");
        if(req.method==="DELETE" && user.role==="privacy" && mayRead) return json(200,{ok:await purge(pool,id,subject)});
        if(!mayRead) return error(403,"details_closed");
        if(req.method==="GET") {
          const r=await pool.query("SELECT inquiry_id,product,country,details,created_at,status FROM leads WHERE inquiry_id=$1 AND deleted_at IS NULL",[id]);
          if(!r.rows.length) return error(404,"missing");
          await log("read",id);
          const history=await pool.query("SELECT kind,status,note,created_at FROM lead_events WHERE inquiry_id=$1 ORDER BY event_id",[id]);
          return json(200,{...r.rows[0],history:history.rows});
        }
        if(req.method==="PATCH" && ["sales","manager"].includes(user.role)) {
          const data=await readJson(req);
          if(!statuses.includes(data?.status) || typeof data?.note!=="string" || data.note.length>1500) return error(400,"invalid");
          const changed=await transaction(pool,async db=>{
            const r=await db.query("UPDATE leads SET status=$2 WHERE inquiry_id=$1 AND deleted_at IS NULL RETURNING inquiry_id",[id,data.status]);
            if(!r.rows.length) return false;
            await db.query("INSERT INTO lead_events(inquiry_id,actor,kind,status,note) VALUES($1,$2,'followup',$3,$4)",[id,subject,data.status,data.note]);
            await log("update",id,db);
            return true;
          });
          return changed ? json(200,{ok:true}) : error(404,"missing");
        }
      }
      return error(404,"missing");
    } catch {
      // Never log a request, query string, database exception or raw SMTP payload.
      return error(503,"unavailable");
    }
  });
}
