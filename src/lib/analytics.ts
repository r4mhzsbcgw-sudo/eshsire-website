type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    eshsireRussianAnalyticsActive?: boolean;
  }
}

export type CtaEventName =
  | "generate_lead"
  | "contact_click"
  | "email_click"
  | "lead_form_open"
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
  }
) {
  if (typeof window === "undefined") return;
  if (params.language === "ru") {
    let consent=false;
    try{consent=localStorage.getItem("eshsire_ru_analytics_consent_v2")==="yes"}catch{}
    if (!consent || window.eshsireRussianAnalyticsActive !== true) return;
    if(eventName==="generate_lead"){
      const id=process.env.NEXT_PUBLIC_YANDEX_METRICA_ID??"";
      if(/^\d{5,12}$/.test(id)) {
        try{window.ym?.(Number(id),"reachGoal","lead_submit_success")}catch{}
      }
    }
  }
  if (typeof window.gtag !== "function") return;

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

  try {
    window.gtag("event", eventName, payload);
  } catch {
    // A blocked analytics provider must not turn an accepted inquiry into a failure.
  }
}
