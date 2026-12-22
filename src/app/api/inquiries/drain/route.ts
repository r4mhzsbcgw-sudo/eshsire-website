import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { globalPool } from "../../../../../services/global-leads/runtime.mjs";
import { cleanupGlobal, health, sendNext } from "../../../../../services/global-leads/core.mjs";
import { sendAdminInquiryEmail, sendCustomerConfirmationEmail } from "@/lib/inquiries/email";
import { syncInquiryLead } from "@/lib/inquiries/sync";
import { buildNextFollowUpDate, type StoredInquiryLead } from "@/lib/inquiries/types";

export const runtime="nodejs";
export const maxDuration=60;

function authorized(req:Request){
  const secret=process.env.GLOBAL_INQUIRY_WORKER_SECRET??"";
  const actual=Buffer.from(req.headers.get("authorization")??"");
  const expected=Buffer.from(`Bearer ${secret}`);
  return secret.length>=32&&actual.length===expected.length&&timingSafeEqual(actual,expected);
}

export async function POST(req:Request){
  if(process.env.VERCEL_ENV!=="production"||process.env.ESHSIRE_RU_MIRROR==="1"||process.env.GLOBAL_INQUIRY_WORKER_APPROVED!=="1"||!authorized(req))return NextResponse.json({ok:false},{status:403});
  try{
    const pool=globalPool();
    const outcome=await sendNext(pool,async(item:{created_at:Date|string;payload:StoredInquiryLead;lead_id:string;channel:string},key:string)=>{
      const createdAt=new Date(item.created_at).toISOString();
      const lead:StoredInquiryLead={...item.payload,id:item.lead_id,createdAt,nextFollowUpDate:buildNextFollowUpDate(new Date(createdAt)),status:"New"};
      if(item.channel==="webhook"){
        const r=await syncInquiryLead(lead,key);return {ok:r.ok&&!r.skipped};
      }
      const r=item.channel==="admin-email"?await sendAdminInquiryEmail(lead,key):await sendCustomerConfirmationEmail(lead,key);
      return r.ok?{ok:true,receipt:r.messageId}:{ok:false};
    },{webhookIdempotent:process.env.GLOBAL_INQUIRY_WEBHOOK_IDEMPOTENT_APPROVED==="1"});
    const counts=await health(pool);
    if(process.env.GLOBAL_INQUIRY_RETENTION_APPROVED==="1")await cleanupGlobal(pool,Number(process.env.GLOBAL_INQUIRY_RETENTION_DAYS));
    const limit=Number(process.env.GLOBAL_INQUIRY_BACKLOG_ALERT_COUNT);
    if(!Number.isSafeInteger(limit)||limit<1||counts.review>0||counts.due>=limit)console.error("global_lead_outbox_alert",{review:counts.review,due:counts.due});
    return NextResponse.json({ok:true,outcome,...counts},{headers:{"Cache-Control":"no-store"}});
  }catch{console.error("global_lead_worker_unavailable");return NextResponse.json({ok:false},{status:503});}
}
