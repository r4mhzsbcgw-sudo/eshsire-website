import "server-only";

export function russianReceiver() {
  const test = process.env.VERCEL_ENV !== "production";
  // Production configuration by itself is not evidence of data-flow approval.
  if (!test && process.env.RU_INQUIRY_RECEIVER_APPROVED !== "1") return null;
  const target = (test ? process.env.RU_TEST_INQUIRY_RECEIVER_URL : process.env.RU_INQUIRY_RECEIVER_URL)?.trim();
  const token = (test ? process.env.RU_TEST_INQUIRY_RECEIVER_TOKEN : process.env.RU_INQUIRY_RECEIVER_TOKEN)?.trim();
  if (!target || !token) return null;
  try {
    const endpoint = new URL(target);
    const localFixture = test && !process.env.VERCEL_ENV && endpoint.hostname === "127.0.0.1" && endpoint.protocol === "http:";
    if ((!localFixture && endpoint.protocol !== "https:") || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) return null;
    return { endpoint, token, test };
  } catch {
    return null;
  }
}
