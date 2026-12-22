import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { LocaleProvider } from "@/context/LocaleContext";
import { getDictionary } from "@/i18n/get-dictionary";
import {
  cjkLocales,
  htmlLangMap,
  isIndexableLocale,
  isLocale,
  isRtlLocale,
  locales,
  type Locale,
} from "@/i18n/locales";
import { siteConfig } from "@/lib/config";
import { RussianAnalytics } from "@/components/RussianAnalytics";
import { GlobalAdAttribution } from "@/components/GlobalAdAttribution";
import { approvedRussianLeadOrigin } from "@/lib/inquiries/ru-entry";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: string }>;
  }
): Promise<Metadata> {
  const params = await props.params;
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
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
  };
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout(
  props: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;

  const {
    children
  } = props;

  const { locale: localeParam } = params;
  if (!isLocale(localeParam)) notFound();

  const locale = localeParam as Locale;
  const dict = await getDictionary(locale);
  const russianLeadOrigin=locale==="ru"?await approvedRussianLeadOrigin():undefined;
  const rtl = isRtlLocale(locale);
  const fontClass = cjkLocales.includes(locale)
    ? "font-[family-name:var(--font-noto)]"
    : "font-[family-name:var(--font-inter)]";

  return (
    <div
      lang={htmlLangMap[locale]}
      dir={rtl ? "rtl" : "ltr"}
      className={fontClass + (rtl ? " text-right" : "")}
    >
      <JsonLd locale={locale} />
      <LocaleProvider locale={locale} dict={dict} russianMirror={locale === "ru" && process.env.ESHSIRE_RU_MIRROR === "1"} russianLeadOrigin={russianLeadOrigin}>
        <Header />
        <main>{children}</main>
        <Footer />
        {locale === "ru" && <RussianAnalytics approved={process.env.RU_ANALYTICS_APPROVED === "1" && (process.env.VERCEL_ENV === "production" || (process.env.VERCEL_ENV === "ru-locked" && process.env.ESHSIRE_RU_MIRROR === "1"))} />}
        {locale !== "ru" && <GlobalAdAttribution locale={locale} approved={process.env.VERCEL_ENV==="production"&&process.env.GLOBAL_INQUIRY_ATTRIBUTION_APPROVED==="1"&&process.env.ESHSIRE_RU_MIRROR!=="1"} />}
      </LocaleProvider>
    </div>
  );
}
