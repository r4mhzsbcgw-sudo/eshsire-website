import type { Metadata } from "next";
import { deploymentRobots } from "@/lib/robots";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { JsonLd } from "@/components/JsonLd";
import { LocaleProvider } from "@/context/LocaleContext";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  htmlLangMap,
  isIndexableLocale,
  isLocale,
  isRtlLocale,
  locales,
  type Locale,
} from "@/i18n/locales";
import { siteConfig } from "@/lib/config";
import { RussianAnalytics } from "@/components/RussianAnalytics";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) return {};
  const dict = await getDictionary(localeParam);
  const indexable = isIndexableLocale(localeParam);

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: dict.meta.siteTitle,
      template: "%s | " + siteConfig.name,
    },
    description: dict.meta.siteDescription,
    robots: deploymentRobots(indexable
      ? { index: true, follow: true }
      : { index: false, follow: true }),
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) notFound();

  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const rtl = isRtlLocale(locale);

  return (
    <div
      lang={htmlLangMap[locale]}
      dir={rtl ? "rtl" : "ltr"}
      className={rtl ? "text-right" : undefined}
    >
      <JsonLd locale={locale} />
      <LocaleProvider locale={locale} dict={dict}>
        <Header />
        <main id="main-content">{children}</main>
        <Footer locale={locale} />
        {locale === "ru" && <RussianAnalytics approved={process.env.RU_ANALYTICS_APPROVED === "1" && process.env.VERCEL_ENV !== "preview"} />}
        <WhatsAppFloat />
      </LocaleProvider>
    </div>
  );
}
