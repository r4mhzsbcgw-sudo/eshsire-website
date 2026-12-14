import { Inter, Noto_Sans_SC } from "next/font/google";
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { htmlLangMap, isLocale, isRtlLocale } from "@/i18n/locales";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-noto",
  display: "swap",
});

export const metadata: Metadata = {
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
      <body className={`${inter.variable} ${notoSansSC.variable} font-sans`}>
        <noscript><style>{`[data-fade-in]{opacity:1!important;transform:none!important}[data-inquiry-form] noscript~*{display:none!important}`}</style></noscript>
        {process.env.VERCEL_ENV === "production" && localeHeader !== "ru" && <GoogleAnalytics />}
        {children}
      </body>
    </html>
  );
}
