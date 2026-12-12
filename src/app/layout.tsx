import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { htmlLangMap, isLocale, isRtlLocale } from "@/i18n/locales";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { deploymentRobots } from "@/lib/robots";
import "./globals.css";
import "./brand.css";

export const metadata: Metadata = {
  robots: deploymentRobots(),
  verification: {
    google: "epNaoeeL6g2fK5kvynreug20_6rc-dVjy9UGE4GxXe4",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const localeHeader = headers().get("x-locale") ?? "en";
  const lang = isLocale(localeHeader) ? htmlLangMap[localeHeader] : "en";
  const dir = isLocale(localeHeader) && isRtlLocale(localeHeader) ? "rtl" : "ltr";

  return (
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <body className="font-sans">
        {process.env.VERCEL_ENV !== "preview" && (
          localeHeader !== "ru" ? <GoogleAnalytics /> :
            process.env.RU_ANALYTICS_APPROVED === "1" ? <GoogleAnalytics russian /> : null
        )}
        {children}
      </body>
    </html>
  );
}
