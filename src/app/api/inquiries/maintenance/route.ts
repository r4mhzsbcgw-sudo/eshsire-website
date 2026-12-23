import { timingSafeEqual } from "node:crypto";
import { productionLedger } from "@/lib/inquiries/durable-receipts.mjs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization") ?? "";
  const expected = secret ? `Bearer ${secret}` : "";
  if (process.env.VERCEL_ENV !== "production" || process.env.ESHSIRE_RU_MIRROR === "1" || !secret || secret.length < 32 ||
      Buffer.byteLength(supplied) !== Buffer.byteLength(expected) ||
      !timingSafeEqual(Buffer.from(supplied), Buffer.from(expected))) {
    return Response.json({ ok: false }, { status: 404, headers:{"Cache-Control":"no-store"} });
  }
  try {
    const {ledger} = await productionLedger();
    const result = await ledger.maintain();
    if (result.ambiguous > 0) {
      console.error("[inquiries] ambiguous receipts require operator reconciliation", {count:result.ambiguous});
    }
    return Response.json({ok:result.ambiguous === 0,...result}, {status:result.ambiguous === 0 ? 200 : 503,headers:{"Cache-Control":"no-store"}});
  } catch {
    console.error("[inquiries] daily receipt maintenance failed");
    return Response.json({ok:false}, {status:503,headers:{"Cache-Control":"no-store"}});
  }
}
