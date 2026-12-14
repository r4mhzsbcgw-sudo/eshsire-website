import { NextResponse } from "next/server";
import { getClientIp, isRateLimited } from "@/lib/inquiries/guard";
import { processInquirySubmission } from "@/lib/inquiries/process";
import { isHoneypotTriggered, validateInquiryPayload } from "@/lib/inquiries/validate";

export async function POST(request: Request) {
  // Preview must never write inquiries or send notifications, regardless of its environment variables.
  if (process.env.VERCEL_ENV === "preview") {
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 503 });
  }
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
    console.warn("[inquiries] rate limited");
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

  const result = await processInquirySubmission(validation.payload);

  if (!result.ok) {
    return NextResponse.json({ ok: false, userMessage: "delivery_failed" }, { status: 503 });
  }

  return NextResponse.json({
    ok: true,
    id: result.lead.id,
    createdAt: result.lead.createdAt,
    userMessage: "success",
    received: result.duplicate !== true,
    duplicate: result.duplicate ?? false,
  });
}
