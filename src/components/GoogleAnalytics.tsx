"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/config";
import { ContactClickAnalytics } from "./ContactClickAnalytics";

export function GoogleAnalytics({ russian = false }: { russian?: boolean }) {
  const gaId = siteConfig.gaId;
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    function sync() {
      try {
        const consent = localStorage.getItem("eshsire_ga_consent") === "yes";
        (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = !consent;
        setAllowed(consent);
      } catch { setAllowed(false); }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [gaId]);
  if (!gaId) return null;

  return (
    <>
      <button type="button" aria-pressed={allowed} className="fixed bottom-4 left-4 z-40 rounded bg-industrial-dark px-3 py-2 text-xs text-white" onClick={() => {
        try {
          localStorage.setItem("eshsire_ga_consent", allowed ? "no" : "yes");
          (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = allowed;
          if (allowed) location.reload();
          else setAllowed(true);
        } catch { /* Keep disabled when storage is unavailable. */ }
      }}>{russian ? (allowed ? "Отключить Google Analytics" : "Разрешить Google Analytics") : (allowed ? "Disable Google Analytics" : "Allow Google Analytics")}</button>
      {allowed && <>
      <ContactClickAnalytics />
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${gaId}'${russian ? ", {page_location: location.origin + location.pathname, page_referrer: location.origin, allow_google_signals: false, allow_ad_personalization_signals: false}" : ""});
        `}
      </Script>
      </>}
    </>
  );
}
