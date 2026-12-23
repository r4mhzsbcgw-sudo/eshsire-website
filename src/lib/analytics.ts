import { parseProductInterest } from "./inquiries/types";
import { parseInquirySourcePage } from "./inquiries/source-pages";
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
  | "lead_form_start"
  | "lead_form_validation_error"
  | "lead_form_delivery_failed"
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
    source_article?: string;
    source_page?: string;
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
  const interest = parseProductInterest(params.product_interest);
  if (interest) {
    payload.product_interest = interest;
  }
  if (params.source_article && /^\/[a-z]{2}\/blog\/[a-z0-9-]+$/.test(params.source_article)) {
    payload.source_article = params.source_article;
  }
  if(params.source_page && /^\/[a-z]{2}\//.test(params.source_page) && parseInquirySourcePage(params.source_page.slice(4))) {
    payload.source_page = params.source_page;
  }

  try {
    window.gtag("event", eventName, payload);
  } catch {
    // A blocked analytics provider must not turn an accepted inquiry into a failure.
  }
}
