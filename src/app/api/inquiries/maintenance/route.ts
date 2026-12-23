import { timingSafeEqual } from "node:crypto";
import { productionLedger } from "@/lib/inquiries/durable-receipts.mjs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization") ?? "";
  const expected = secret ? `Bearer ${secret}` : "";
  if (process.env.VERCEL_ENV !== "production" || !secret || secret.length < 32 ||
      Buffer.byteLength(supplied) !== Buffer.byteLength(expected) ||
      !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return Response.json({ ok: false }, { status: 404 });
  }
  try {
    const {ledger} = await productionLedger();
    const result = await ledger.maintain();
    if (result.ambiguous > 0) {
      console.error("[inquiries] ambiguous receipts require operator reconciliation", {count:result.ambiguous});
    }
    return Response.json({ok:result.ambiguous === 0,...result}, {status:result.ambiguous === 0 ? 200 : 503});
  } catch {
    console.error("[inquiries] daily receipt maintenance failed");
    return Response.json({ok:false}, {status:503});
  }
}
