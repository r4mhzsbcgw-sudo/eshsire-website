import type { Metadata } from "next";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { FactoryStatsBar } from "@/components/home/FactoryStatsBar";
import { ProductCategories } from "@/components/home/ProductCategories";
import { ProjectApplications } from "@/components/home/ProjectApplications";
import { VisualProductionTracking } from "@/components/home/VisualProductionTracking";
import { FactoryStrength } from "@/components/home/FactoryStrength";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { GlobalExport } from "@/components/home/GlobalExport";
import { FactoryVideo } from "@/components/home/FactoryVideo";
import { QuoteRequestSection } from "@/components/home/QuoteRequestSection";
import { ContactCTA } from "@/components/home/ContactCTA";
import { ProductionTrackingJsonLd } from "@/components/seo/StructuredData";
import { EnglishHomeConversionBar } from "@/components/pages/EnglishConversionBlocks";
import { Button } from "@/components/ui/Button";
import { getDictionary } from "@/i18n/get-dictionary";
import { isLocale, type Locale } from "@/i18n/locales";
import { buildPageMetadata } from "@/lib/seo";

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
    title: dict.meta.siteTitle,
    description: dict.meta.siteDescription,
  });
}

export default async function HomePage({ params }: { params: { locale: string } }) {
  const locale = isLocale(params.locale) ? (params.locale as Locale) : "en";
  const russianHero = locale === "ru" ? (await getDictionary(locale)).home.hero : null;

  return (
    <>
      <ProductionTrackingJsonLd locale={locale} />
      {russianHero && (
        <section className="bg-industrial-dark px-4 pb-8 pt-28 text-white sm:px-8">
          <div className="mx-auto max-w-7xl">
            <h1 className="max-w-3xl text-3xl font-bold md:text-5xl">{russianHero.title}</h1>
            <p className="mt-4 max-w-2xl text-base text-industrial-light md:text-lg">{russianHero.subtitle}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/ru/contact#quote-form" variant="primary">{russianHero.ctaQuote}</Button>
              <Button href="/ru/spc-flooring-for-distributors" variant="outline">Условия для дистрибьюторов</Button>
            </div>
            <Link href="/ru/blog" className="mt-5 inline-block text-sm font-semibold text-accent hover:underline">
              Статьи о выборе и закупке SPC
            </Link>
          </div>
        </section>
      )}
      <Hero />
      <EnglishHomeConversionBar />
      <FactoryStatsBar />
      <ProductCategories />
      <ProjectApplications />
      <VisualProductionTracking />
      <FactoryStrength />
      <WhyChooseUs />
      <GlobalExport />
      <FactoryVideo />
      <QuoteRequestSection />
      <ContactCTA />
    </>
  );
}
