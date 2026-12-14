"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export function ContactClickAnalytics() {
  useEffect(() => {
    function trackContactClick(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const target = new URL(link.href);
      const isWhatsApp = target.hostname === "wa.me";
      const isPortal = target.origin === "https://lead-api.eshsire.com";
      const isContactLink = isPortal ||
        target.protocol === "mailto:" ||
        target.protocol === "tel:" ||
        (target.origin === window.location.origin &&
          (/^\/[^/]+\/contact\/?$/.test(target.pathname) || target.hash === "#quote-form"));
      if (!isWhatsApp && !isContactLink) return;

      const pagePath = window.location.pathname;
      trackEvent(isWhatsApp ? "whatsapp_click" : isPortal ? "lead_form_open" : target.protocol === "mailto:" ? "email_click" : "contact_click", {
        page_path: pagePath,
        language: pagePath.split("/")[1] || "en",
        cta_location: link.dataset.contactLocation || "contact_link",
      });
    }

    document.addEventListener("click", trackContactClick, true);
    return () => document.removeEventListener("click", trackContactClick, true);
  }, []);
  return null;
}
