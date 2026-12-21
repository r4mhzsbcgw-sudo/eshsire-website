import { appendInquiryLead, markInquiryWebhookFailed, markInquiryWebhookSynced } from "./store";
import { sendAdminInquiryEmail, sendCustomerConfirmationEmail, logCustomerEmailResult } from "./email";
import { syncInquiryLead } from "./sync";
import { buildNextFollowUpDate, type InquiryLeadPayload, type StoredInquiryLead } from "./types";
import { reserveInquirySubmission } from "./guard";
import { fingerprint, productionLedger } from "./durable-receipts.mjs";
import { inquiryConversionEligible } from "./conversion";

export type ProcessResult =
  | { ok: true; lead: StoredInquiryLead; duplicate?: boolean; adminEmail: boolean; webhook: boolean }
  | { ok: false; reason: "delivery_failed" };

function createLead(payload: InquiryLeadPayload): StoredInquiryLead {
  const createdAt = new Date().toISOString();
  return {
    ...payload,
    id: `inq_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
    createdAt,
    nextFollowUpDate: buildNextFollowUpDate(new Date(createdAt)),
    status: "New",
  };
}

function isDevLocalStore(): boolean {
  return process.env.NODE_ENV === "development";
}

export async function processInquirySubmission(payload: InquiryLeadPayload): Promise<ProcessResult> {
  if (!isDevLocalStore()) return deliverDurably(payload);
  const reservation = reserveInquirySubmission(payload.email, payload.whatsapp, payload.message);
  if (reservation.status === "duplicate") {
    console.warn("[inquiries] duplicate submission suppressed");
    const lead = createLead(payload);
    return { ok: true, lead, duplicate: true, adminEmail: false, webhook: false };
  }
  if (reservation.status === "pending") return { ok: false, reason: "delivery_failed" };

  let delivered = false;
  try {
    const result = await deliverInquiry(payload);
    delivered = result.ok;
    return result;
  } finally {
    reservation.finish(delivered);
  }
}

async function deliverDurably(payload: InquiryLeadPayload): Promise<ProcessResult> {
  try {
    // The current production deployment uses Resend alone. Do not silently run
    // an untested second destination without its own idempotent acknowledgement.
    if (process.env.INQUIRY_WEBHOOK_URL?.trim()) throw Error("Durable webhook adapter required");
    const {ledger,secret}=await productionLedger();
    const key=fingerprint(payload,secret);
    const reservation=await ledger.reserve(key);
    if(reservation.status==="pending") return {ok:false,reason:"delivery_failed"};
    const lead: StoredInquiryLead={...payload,id:reservation.id,createdAt:reservation.createdAt,nextFollowUpDate:buildNextFollowUpDate(new Date(reservation.createdAt)),status:"New"};
    if(reservation.status==="duplicate") return {ok:true,lead,duplicate:true,adminEmail:false,webhook:false};
    const mail=await sendAdminInquiryEmail(lead,"global-admin/"+lead.id);
    if(!mail.ok||!mail.messageId) {
      await ledger.retry(key,reservation.token);
      return {ok:false,reason:"delivery_failed"};
    }
    // Only the owning lease can commit the first acknowledged receipt. If a
    // response is lost or the DB commits late, retries replay the same email key.
    if(!await ledger.accept(key,reservation.token,mail.messageId)) return {ok:false,reason:"delivery_failed"};
    if(inquiryConversionEligible(lead,false)) {
      const confirmation=await sendCustomerConfirmationEmail(lead,"global-customer/"+lead.id);
      logCustomerEmailResult(lead.id,lead.email,lead.locale,confirmation);
    }
    return {ok:true,lead,adminEmail:true,webhook:false};
  } catch {
    console.error("[inquiries] durable receipt failed");
    return {ok:false,reason:"delivery_failed"};
  }
}

async function deliverInquiry(payload: InquiryLeadPayload): Promise<ProcessResult> {
  let lead = createLead(payload);

  if (isDevLocalStore()) {
    try {
      lead = await appendInquiryLead(payload);
      console.info(`[inquiries] saved locally: id=${lead.id}`);
    } catch (err) {
      console.error("[inquiries] local save failed:", err instanceof Error ? err.message : err);
    }
  }

  const adminResult = await sendAdminInquiryEmail(lead);
  const webhookResult = await syncInquiryLead(lead);

  const webhookOk = webhookResult.ok && !webhookResult.skipped;
  const webhookSkipped = webhookResult.ok && webhookResult.skipped;

  if (webhookOk) {
    console.info(`[inquiries] webhook delivered: id=${lead.id}`);
    if (isDevLocalStore()) await markInquiryWebhookSynced(lead.id).catch(() => {});
  } else if (!webhookSkipped) {
    console.error(`[inquiries] webhook delivery failed: id=${lead.id}`);
    if (isDevLocalStore()) await markInquiryWebhookFailed(lead.id).catch(() => {});
  }

  const delivered = adminResult.ok || webhookOk;

  if (!delivered) {
    console.error(`[inquiries] delivery failed: id=${lead.id} admin=${adminResult.ok} webhook=${webhookOk}`);
    return { ok: false, reason: "delivery_failed" };
  }

  const customerResult = await sendCustomerConfirmationEmail(lead);
  logCustomerEmailResult(lead.id, lead.email, lead.locale, customerResult);

  return {
    ok: true,
    lead,
    adminEmail: adminResult.ok,
    webhook: webhookOk,
  };
}
