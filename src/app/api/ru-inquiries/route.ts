import { NextResponse } from "next/server";
import { getClientIp, isRateLimited } from "@/lib/inquiries/guard";
import { cleanRussianAttribution } from "@/lib/ru-attribution";

function reply(status: number, code: string) {
  return NextResponse.json({ ok: false, code }, { status, headers: { "Cache-Control": "no-store" } });
}

const products = new Set(["spc-flooring", "lvt-flooring", "wall-panels", "accessories", "oem", "mixed-container"]);
const fieldLengths = {
  name: 120, company: 160, country: 100, product: 32, quantity: 120, targetPort: 120,
  email: 254, whatsapp: 32, thickness: 80, wearLayer: 80, installation: 40, color: 100, purchaseTime: 120, notes: 2000,
} as const;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  // Next normalizes request.url to its internal hostname on some deployments.
  const host = request.headers.get("host");
  const originScheme = process.env.VERCEL_ENV ? "https" : "http";
  if (request.headers.get("sec-fetch-site") === "cross-site" || (origin && origin !== `${originScheme}://${host}`)) {
    return reply(403, "invalid_origin");
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply(415, "invalid_fields");
  if (isRateLimited(getClientIp(request))) return reply(429, "rate_limited");

  const reader = request.body?.getReader();
  if (!reader) return reply(400, "invalid_fields");
  const decoder = new TextDecoder();
  let size = 0;
  let raw = "";
  let data: Record<string, unknown>;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 18_000) {
        await reader.cancel();
        return reply(413, "invalid_fields");
      }
      raw += decoder.decode(value, { stream: true });
    }
    data = JSON.parse(raw + decoder.decode());
    if (!data || typeof data !== "object" || Array.isArray(data)) return reply(400, "invalid_fields");
  } catch {
    return reply(400, "invalid_fields");
  }

  if (data.website) return reply(400, "invalid_fields");
  const fields = {} as Record<keyof typeof fieldLengths, string>;
  for (const key of Object.keys(fieldLengths) as (keyof typeof fieldLengths)[]) {
    const input = data[key];
    if (input !== undefined && (typeof input !== "string" || input.length > fieldLengths[key])) return reply(400, "invalid_fields");
    fields[key] = typeof input === "string" ? input.trim() : "";
  }
  const { name, company, country, product, quantity, targetPort, email, whatsapp } = fields;
  if (!name || !company || !country || !products.has(product) || !quantity || !targetPort || data.acknowledged !== true) {
    return reply(400, "invalid_fields");
  }
  if (!email && !whatsapp) return reply(400, "contact_required");
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400, "invalid_email");
  if (whatsapp && (!/^\+?[\d\s().-]+$/.test(whatsapp) || !/^\d{8,15}$/.test(whatsapp.replace(/\D/g, "")))) return reply(400, "invalid_whatsapp");
  const submissionId = data.submissionId;
  if (typeof submissionId !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(submissionId)) {
    return reply(400, "invalid_fields");
  }

  const test = process.env.VERCEL_ENV !== "production";
  const receiver = test ? process.env.RU_TEST_INQUIRY_RECEIVER_URL : process.env.RU_INQUIRY_RECEIVER_URL;
  const token = test ? process.env.RU_TEST_INQUIRY_RECEIVER_TOKEN : process.env.RU_INQUIRY_RECEIVER_TOKEN;
  if (!receiver || !token) return reply(503, "receiver_unavailable");
  try {
    const endpoint = new URL(receiver);
    const localFixture = test && !process.env.VERCEL_ENV && endpoint.hostname === "127.0.0.1";
    if (endpoint.protocol !== "https:" && !localFixture) return reply(503, "receiver_unavailable");

    const receipt = await fetch(endpoint, {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "Idempotency-Key": (test ? "test:" : "live:") + submissionId,
      },
      body: JSON.stringify({
        submissionId, test, noticeRevision: "ru-growth-v1", locale: "ru",
        intent: data.intent === "samples" || data.intent === "price" ? data.intent : "catalog",
        fields, attribution: cleanRussianAttribution(
          data.attribution && typeof data.attribution === "object" ? data.attribution as Record<string, unknown> : {}
        ),
      }),
      signal: AbortSignal.timeout(9_000),
    });
    if (!receipt.ok || !receipt.headers.get("content-type")?.includes("application/json")) return reply(503, "receiver_unavailable");
    const result = await receipt.json();
    if (result?.stored !== true || result?.notificationQueued !== true || result?.submissionId !== submissionId || typeof result.firstReceipt !== "boolean") {
      return reply(503, "receiver_unavailable");
    }
    return NextResponse.json({ ok: true, received: true, firstReceipt: result.firstReceipt, test }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    // No fields, request headers or remote exception text in ordinary logs.
    return reply(503, "receiver_unavailable");
  }
}
