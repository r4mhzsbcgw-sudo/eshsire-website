import "server-only";

export const submissionIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export function inquiryReceiver(prefix: "RU" | "EN") {
  const test = process.env.VERCEL_ENV !== "production";
  const liveApproved = process.env[`${prefix}_INQUIRY_RECEIVER_APPROVED`] === "1";
  if (!test && !liveApproved) return null;
  const key = `${prefix}_${test ? "TEST_" : ""}INQUIRY_RECEIVER`;
  const target = process.env[key + "_URL"]?.trim();
  const token = process.env[key + "_TOKEN"]?.trim();
  if (!target || !token) return null;
  try {
    const endpoint = new URL(target);
    const loopback = test && !process.env.VERCEL_ENV && endpoint.hostname === "127.0.0.1" && endpoint.protocol === "http:";
    if ((!loopback && endpoint.protocol !== "https:") || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) return null;
    return { endpoint, token, test };
  } catch {
    return null;
  }
}

export async function persistInquiry(receiver: NonNullable<ReturnType<typeof inquiryReceiver>>, submissionId: string, payload: object) {
  const { endpoint, token, test } = receiver;
  try {
    const response = await fetch(endpoint, {
      method: "POST", redirect: "error", cache: "no-store",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Idempotency-Key": (test ? "test:" : "live:") + submissionId,
      },
      body: JSON.stringify({ ...payload, submissionId, test }),
      signal: AbortSignal.timeout(9000),
    });
    if (response.status === 409) return { status: "conflict" } as const;
    if (![200, 201].includes(response.status) || !response.headers.get("content-type")?.includes("application/json")) return { status: "unavailable" } as const;
    const receipt = await response.json();
    if (receipt?.stored !== true || receipt?.notificationQueued !== true ||
        receipt?.submissionId !== submissionId || typeof receipt.firstReceipt !== "boolean") return { status: "unavailable" } as const;
    return { status: "stored", firstReceipt: receipt.firstReceipt, test } as const;
  } catch {
    return { status: "unavailable" } as const;
  }
}
