import Script from "next/script";
import { siteConfig } from "@/lib/config";
import { ContactClickAnalytics } from "./ContactClickAnalytics";

export function GoogleAnalytics({ russian = false }: { russian?: boolean }) {
  const gaId = siteConfig.gaId;
  if (!gaId) return null;

  return (
    <>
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
    </>
  );
}
