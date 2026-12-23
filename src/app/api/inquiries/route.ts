import { NextResponse } from "next/server";
import { getClientIp, isRateLimited } from "@/lib/inquiries/guard";
import { processInquirySubmission } from "@/lib/inquiries/process";
import { isHoneypotTriggered, validateInquiryPayload } from "@/lib/inquiries/validate";
import { inquiryConversionEligible } from "@/lib/inquiries/conversion";
import { getBlogPost } from "@/content/blog";
import { isLocale } from "@/i18n/locales";
import { parseInquirySourcePage } from "@/lib/inquiries/source-pages";

export async function POST(request: Request) {
  // Preview must never write inquiries or send notifications, regardless of its environment variables.
  if (process.env.VERCEL_ENV === "preview" || process.env.ESHSIRE_RU_MIRROR === "1" || process.env.VERCEL_ENV === "ru-locked") {
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 503 });
  }
  let body: unknown;
  try {
    const length=Number(request.headers.get("content-length")??0);
    if(length>24000)return NextResponse.json({ok:false,userMessage:"validation_error"},{status:413});
    const raw=await request.text();if(Buffer.byteLength(raw)>24000)return NextResponse.json({ok:false,userMessage:"validation_error"},{status:413});
    body = JSON.parse(raw);
  } catch {
    console.error("[api/inquiries] invalid JSON body");
    return NextResponse.json({ ok: false, userMessage: "validation_error" }, { status: 400 });
  }

  if (body && typeof body === "object" && isHoneypotTriggered(body as Record<string, unknown>)) {
    console.warn("[inquiries] honeypot triggered — discarded silently");
    return NextResponse.json({ ok: true, userMessage: "success", received: false, honeypot: true });
  }

  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    console.warn("[inquiries] rate limited");
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 429 });
  }

  const validation = validateInquiryPayload(body);
  if (!validation.ok) {
    console.error(`[api/inquiries] validation failed: ${validation.reason}`);
    return NextResponse.json({ ok: false, userMessage: "validation_error" }, { status: 400 });
  }

  // Preserve the validated PR #27 fingerprint input before normalizing the
  // outbound attribution. Otherwise a retry spanning releases could acquire a
  // different HMAC and send a second notification for the same submission.
  const payload={...validation.payload};
  const source=payload.sourcePage;
  const blog=source.match(/^\/([a-z]{2})\/blog\/([a-z0-9-]+)$/);
  const commercial=source.match(/^\/([a-z]{2})\/([a-z0-9-]+)$/);
  if(blog){if(!isLocale(blog[1])||blog[1]!==payload.locale||!(await getBlogPost(blog[2],blog[1])))payload.sourcePage="contact-page";}
  else if(commercial){if(commercial[1]!==payload.locale||!parseInquirySourcePage(commercial[2]))payload.sourcePage="contact-page";}
  else if(!["website","homepage-quote","contact-page"].includes(source))payload.sourcePage="contact-page";
  const result = await processInquirySubmission(payload,validation.payload);

  if (!result.ok) {
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: result.reason==="conflict"?409:503 });
  }

  return NextResponse.json({
    ok: true,
    id: result.lead.id,
    createdAt: result.lead.createdAt,
    userMessage: "success",
    received: result.duplicate !== true,
    duplicate: result.duplicate ?? false,
    test: result.test===true || !inquiryConversionEligible(validation.payload,false),
    durable: result.durable===true,
    conversionEligible: result.test!==true && inquiryConversionEligible(validation.payload, result.duplicate === true),
  });
}
