import { NextResponse } from "next/server";
import { getClientIp, isRateLimited } from "@/lib/inquiries/guard";
import { inquiryReceiver, persistInquiry, submissionIdPattern } from "@/lib/inquiries/durable-receiver";
import { processInquirySubmission } from "@/lib/inquiries/process";
import { isHoneypotTriggered, validateInquiryPayload } from "@/lib/inquiries/validate";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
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
    console.warn(`[inquiries] rate limited: ip=${ip.slice(0, 20)}`);
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 429 });
  }

  const validation = validateInquiryPayload(body);
  if (!validation.ok) {
    console.error(`[api/inquiries] validation failed: ${validation.reason}`);
    return NextResponse.json({ ok: false, userMessage: "validation_error" }, { status: 400 });
  }

  if (validation.payload.locale.toLowerCase().split("-")[0] === "ru") {
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 409 });
  }

  const { submissionId, intent } = body as Record<string, unknown>;
  // Preserve the current production webhook and notifications while the new
  // durable receiver is awaiting approval. Preview never uses live delivery.
  if (process.env.VERCEL_ENV === "production" && process.env.EN_INQUIRY_RECEIVER_APPROVED !== "1") {
    if (submissionId !== undefined && (typeof submissionId !== "string" || !submissionIdPattern.test(submissionId))) {
      return NextResponse.json({ ok: false, userMessage: "validation_error" }, { status: 400 });
    }
    const requestIntent = intent === "samples" || intent === "catalog" ? intent : "price";
    const message = requestIntent === "price" ? validation.payload.message : `Request: ${requestIntent}\n${validation.payload.message}`.slice(0, 5000);
    const result = await processInquirySubmission({ ...validation.payload, message });
    if (!result.ok) return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 503 });
    return NextResponse.json({
      ok: true,
      id: result.lead.id,
      createdAt: result.lead.createdAt,
      received: submissionId !== undefined || result.duplicate !== true,
      firstReceipt: result.duplicate !== true,
      duplicate: result.duplicate ?? false,
      test: false,
      userMessage: "success",
    });
  }
  if (typeof submissionId !== "string" || !submissionIdPattern.test(submissionId)) {
    return NextResponse.json({ ok: false, userMessage: "validation_error" }, { status: 400 });
  }
  const receiver = inquiryReceiver("EN");
  if (!receiver) return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 503 });
  const result = await persistInquiry(receiver, submissionId, {
    intent: intent === "samples" || intent === "catalog" ? intent : "price",
    locale: validation.payload.locale,
    fields: validation.payload,
  });

  if (result.status !== "stored") {
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: result.status === "conflict" ? 409 : 503 });
  }

  return NextResponse.json({
    ok: true,
    id: submissionId,
    userMessage: "success",
    received: true,
    firstReceipt: result.firstReceipt,
    test: result.test,
  });
}
