type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type CtaEventName =
  | "generate_lead"
  | "contact_click"
  | "catalog_request"
  | "whatsapp_click"
  | "sample_request";

export function trackEvent(
  eventName: CtaEventName,
  params: {
    page_path: string;
    language: string;
    cta_location: string;
    product_interest?: string;
    request_intent?: "price" | "samples" | "catalog";
  }
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  try { if (window.localStorage.getItem("eshsire_ga_consent") !== "yes") return; }
  catch { return; }

  const payload: AnalyticsParams = {
    page_path: params.page_path,
    language: params.language,
    cta_location: params.cta_location,
  };
  if (params.language === "ru") {
    payload.page_location = window.location.origin + params.page_path;
    payload.page_referrer = window.location.origin;
  }
  if (params.product_interest) {
    payload.product_interest = params.product_interest;
  }
  if (params.request_intent) payload.request_intent = params.request_intent;

  window.gtag("event", eventName, payload);
}
