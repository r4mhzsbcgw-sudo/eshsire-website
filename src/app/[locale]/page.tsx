import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { brandPhotos } from "@/content/manufacturer-editorial";
import { ManufacturerHome } from "@/components/brand/ManufacturerHome";
import { ProductCategories } from "@/components/home/ProductCategories";
import { ProjectApplications } from "@/components/home/ProjectApplications";
import { QuoteRequestSection } from "@/components/home/QuoteRequestSection";
import { ContactCTA } from "@/components/home/ContactCTA";
import { ProductionTrackingJsonLd } from "@/components/seo/StructuredData";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";

const ruTitle = "Производитель SPC и поставки LVT из Китая | ESHSIRE";
const ruDescription = "Замковые покрытия SPC с завода ESHSIRE в Китае и оптовый подбор клеевой и самоклеящейся LVT. Каталог, образцы и расчёт по вашему проекту.";

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const { locale } = params;
  if (!isLocale(locale)) return {};
  const dict = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: "",
    title: locale === "ru" ? ruTitle : dict.meta.siteTitle,
    description: locale === "ru" ? ruDescription : dict.meta.siteDescription,
  });
}

export default async function HomePage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? (params.locale as Locale) : "en";
  if (locale === "en" || locale === "ru") return <>
    <ProductionTrackingJsonLd locale={locale} />
    <ManufacturerHome locale={locale} />
  </>;

  const dict = await getDictionary(locale);
  return (
    <>
      <ProductionTrackingJsonLd locale={locale} />
      <PageHero title={dict.meta.siteTitle} subtitle={dict.meta.siteDescription} image={brandPhotos.spc} showBreadcrumbs={false} />
      <ProductCategories />
      <ProjectApplications />
      <QuoteRequestSection />
      <ContactCTA />
    </>
  );
}
