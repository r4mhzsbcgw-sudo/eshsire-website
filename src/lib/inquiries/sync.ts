import { toWebhookPayload, type StoredInquiryLead } from "./types";

export type WebhookSyncResult =
  | { ok: true; skipped?: false }
  | { ok: true; skipped: true; reason: "missing_webhook_url" }
  | { ok: false; error: string; statusCode?: number };

/**
 * POST inquiry to INQUIRY_WEBHOOK_URL (Google Sheets / Zapier / Apps Script).
 */
export async function syncInquiryLead(lead: StoredInquiryLead, idempotencyKey?:string): Promise<WebhookSyncResult> {
  const webhookUrl = process.env.INQUIRY_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    return { ok: true, skipped: true, reason: "missing_webhook_url" };
  }

  const payload = {...toWebhookPayload(lead),...(idempotencyKey?{inquiryId:lead.id}:{})};

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(idempotencyKey?{"Idempotency-Key":idempotencyKey}:{}) },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      console.error(
        `[inquiries] webhook failed: id=${lead.id} status=${response.status}`
      );
      return { ok: false, error: `HTTP ${response.status}`, statusCode: response.status };
    }

    const contentType = response.headers.get("content-type") ?? "";
    const isAppsScript = new URL(webhookUrl).hostname === "script.google.com";
    const receipt = contentType.includes("json") ? await response.json() : null;
    if (
      (isAppsScript && receipt?.success !== true) ||
      contentType.includes("text/html") ||
      receipt?.success === false ||
      receipt?.ok === false
      || (idempotencyKey && receipt?.success!==true && receipt?.ok!==true)
      || (idempotencyKey && process.env.GLOBAL_INQUIRY_WEBHOOK_IDEMPOTENT_APPROVED==="1" && receipt?.inquiryId!==lead.id)
    ) {
      console.error(`[inquiries] webhook did not acknowledge delivery: id=${lead.id}`);
      return { ok: false, error: "webhook_not_acknowledged" };
    }

    console.info(`[inquiries] webhook success: id=${lead.id}`);
    return { ok: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown webhook error";
    console.error(`[inquiries] webhook error: id=${lead.id} code=transport_exception`);
    return { ok: false, error: message };
  }
}
