import type { Metadata } from "next";
import Image from "next/image";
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
import { ruQuote } from "@/content/russian-products";
import { manufacturerPosition } from "@/config/manufacturer";

const ruTitle = "Производитель SPC и поставки LVT из Китая | ESHSIRE";
const ruDescription = "Замковые покрытия SPC с завода ESHSIRE в Китае и оптовый подбор LVT по толщине, защитному слою и способу монтажа. Каталог, образцы и расчёт по вашему проекту.";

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
  if (locale === "ru") return (
    <div className="bg-industrial-dark">
      <section className="section-padding pt-32 sm:pt-36">
        <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-2">
          <div>
            <p className="section-label">ESHSIRE</p>
            <h1 className="mt-2 text-3xl font-bold md:text-5xl">{manufacturerPosition.ru}</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-industrial-light">{ruDescription}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button href="/ru/spc-flooring" variant="primary">Замковые покрытия SPC</Button>
              <Button href="/ru/lvt-flooring" variant="outline">Плитка LVT</Button>
            </div>
            <Link href={ruQuote()} className="mt-6 inline-block font-semibold text-accent hover:underline">Получить каталог и оптовый расчёт</Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image src="/images/home/factory/01-production.jpg" alt="Линия производства на заводе ESHSIRE" fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
        </div>
      </section>
      <section className="section-padding border-y border-white/10 bg-white/5">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-2xl font-bold">Выберите направление закупки</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {([
              ["/ru/spc-flooring-for-distributors", "SPC оптом для дистрибьюторов", "Эталонный образец, карточка артикула, комплектация первой партии и повторный заказ."],
              ["/ru/lvt-flooring", "Подбор LVT", "Сравните толщину, защитный слой и способы монтажа. Спецификацию и образец уточняем по артикулу."],
              ["/ru/wall-panels", "Стеновые панели и комплектация", "Подбор материала, декоров и совместимых профилей по проекту."],
              ["/ru/wall-panels#pvc-ceiling", "Потолочные панели из ПВХ", "Подбор панелей и профилей по плану потолка; размеры и упаковку сверяем до заказа."],
            ] as const).map(([href, label, copy]) => <Link href={href} key={href} className="glass-card block p-6 hover:border-accent">
              <h3 className="text-lg font-semibold text-accent">{label}</h3><p className="mt-3 text-industrial-light">{copy}</p>
            </Link>)}
          </div>
        </div>
      </section>
      <section className="section-padding mx-auto max-w-7xl">
        <h2 className="text-2xl font-bold">Как согласовываем заказ</h2>
        <ol className="mt-5 list-decimal space-y-2 pl-6 leading-relaxed text-industrial-light">
          <li>Сверяем требования проекта, объём и город поставки.</li>
          <li>Согласовываем спецификацию, образец и при необходимости упаковку под вашей маркой.</li>
          <li>Перед отправкой проверяем партию и согласовываем план погрузки.</li>
        </ol>
        <div className="mt-6 flex flex-wrap gap-4 text-accent">
          <Link href="/ru/factory">Производство и контроль</Link>
          <Link href="/ru/certifications">Документы по артикулу</Link>
          <Link href="/ru/blog">Советы по выбору и закупке</Link>
        </div>
      </section>
    </div>
  );

  return (
    <>
      <ProductionTrackingJsonLd locale={locale} />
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
