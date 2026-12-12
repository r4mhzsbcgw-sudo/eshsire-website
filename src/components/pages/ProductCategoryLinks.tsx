import Link from "next/link";
import { brandPhotos } from "@/content/manufacturer-editorial";
import { productDetailRoutes } from "@/content/product-specifications";
import lvt from "../../../services/ru-leads/lvt-options.json";
import { Action, Masthead, Picture, ProcurementCTA, SectionTitle, type ReviewLocale } from "@/components/brand/Editorial";

const enInstallations = [
  ["Dryback", "Apply compatible adhesive on site and follow the instructions for the chosen SKU."],
  ["Self-adhesive", "Peel back the liner to expose the pre-applied adhesive. Verify substrate requirements."],
  ["Loose lay", "Confirm the substrate and whether the selected model requires perimeter or full adhesion."],
  ["Click-lock", "Join tiles using their interlocking profile. Confirm substrate and underlay requirements."],
];

export function ProductCategoryLinks({ locale, group }: { locale: ReviewLocale; group: "lvt" | "panels" }) {
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;
  const vinyl = group === "lvt";
  const product = vinyl ? "lvt-flooring" : "wall-panels";
  const title = vinyl ? t("LVT flooring", "Виниловая плитка LVT") : t("Interior wall panels", "Интерьерные стеновые панели");
  const description = vinyl
    ? t("Choose the installation system, dimensions and wear layer for your order. Confirm the combination by SKU before sampling.", "Подберите способ монтажа, формат и защитный слой. Подтвердите сочетание параметров по артикулу перед заказом образцов.")
    : t("Compare material, finish and joint profiles for distribution and interior projects.", "Сравните материал, поверхность и профили стыка для оптовых закупок и интерьерных проектов.");
  const installations = ru ? lvt.installations.map(item => [item.label, item.guidance]) : enInstallations;
  const series = productDetailRoutes.filter(item => item.slug.endsWith("-lvt") === vinyl);

  return <div className="brand-surface">
    <Masthead label={t("ESHSIRE · Product range", "ESHSIRE · Ассортимент")} title={title} description={description}
      photo={vinyl ? undefined : { src: brandPhotos.panels, alt: title }}
      actions={<><Action href={`/${locale}/contact?product=${product}#quote-form`}>{t("Request a quote", "Запросить расчёт")}</Action>
        <Action href={`/${locale}/contact?product=${product}&intent=samples#quote-form`} secondary>{t("Request samples", "Получить образцы")}</Action></>}
    />
    <section className="brand-wrap brand-section" id="product-series">
      {vinyl && <>
        <SectionTitle title={t("Four ways to install LVT", "Четыре способа укладки LVT")}>
          {t(`Reference thicknesses: ${lvt.thicknesses.join(" / ")} mm. Wear layer examples: ${lvt.wearLayerExamples.join(" / ")} mm.`, `Варианты толщины: ${lvt.thicknesses.join(" / ").replaceAll(".", ",")} мм. Примеры защитного слоя: ${lvt.wearLayerExamples.join(" / ").replaceAll(".", ",")} мм.`)}
        </SectionTitle>
        <div className="brand-product-index mb-12">
          {installations.map(([label, detail]) => <div key={label} className="brand-product-index__item"><h3>{label}</h3><p>{detail}</p></div>)}
        </div>
        <p className="mb-12">{t("The reference minimum order quantity (MOQ) for LVT is 1,000 m² per colour. Confirm the minimum for your SKU and packaging.", "Ориентир по минимальной партии для LVT — 1 000 м² на цвет. Уточните минимум по выбранному артикулу и упаковке.")}</p>
      </>}
      <SectionTitle title={t("Compare product series", "Сравните серии")} />
      {vinyl ? <div className="brand-rows">{series.map(item => <Link key={item.path} href={`/${locale}${item.path}`}>
        <strong>{item.name[ru ? 1 : 0]}</strong><span>{item.description[ru ? 1 : 0]}</span><span aria-hidden="true">↗</span>
      </Link>)}</div> : <div className="brand-factory-grid">
        {series.map(item => <Link className="brand-factory-stage" key={item.path} href={`/${locale}${item.path}`}>
          {item.image && <div className="brand-factory-stage__photo"><Picture photo={{ src: item.image, alt: "" }} sizes="(max-width: 700px) 100vw, 34vw" /></div>}
          <div className="py-4"><h3>{item.name[ru ? 1 : 0]} ↗</h3><p>{item.description[ru ? 1 : 0]}</p></div>
        </Link>)}
      </div>}
    </section>
    <ProcurementCTA locale={locale} product={product} />
  </div>;
}
