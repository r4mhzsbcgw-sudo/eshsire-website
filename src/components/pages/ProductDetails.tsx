import Link from "next/link";
import { Action, Masthead, ProcurementCTA, SectionTitle, type ReviewLocale } from "@/components/brand/Editorial";
import { getWhatsAppUrl } from "@/lib/config";
import { products, productDetailRoutes } from "@/content/product-specifications";

type Product = (typeof products)[number];

export function ProductDetails({ product, locale, standalone = false }: {
  product: Product;
  locale: ReviewLocale;
  standalone?: boolean;
}) {
  const ru = locale === "ru";
  const l = ru ? 1 : 0;
  const t = (en: string, russian: string) => ru ? russian : en;
  const inquiry = `/${locale}/contact?product=${product.slug}&intent=`;
  const related = product.slug.endsWith("-lvt")
    ? products.filter(item => item.slug.endsWith("-lvt") && item.slug !== product.slug)
    : productDetailRoutes.filter(item => !item.slug.endsWith("-lvt") && item.slug !== product.slug);
  const actions = <>
    <Action href={inquiry + "price#quote-form"}>{t("Request a quote", "Запросить расчёт")}</Action>
    <Action href={inquiry + "samples#quote-form"} secondary>{t("Request samples", "Запросить образцы")}</Action>
  </>;

  return <div className="brand-surface">
    {standalone && <Masthead label={t("ESHSIRE · Product range", "ESHSIRE · Ассортимент")}
      title={product.name[l]} description={product.description[l]}
      photo={product.image ? { src: product.image, alt: product.name[l] } : undefined}
      actions={actions}
    />}
    <section className="brand-section brand-wrap" id="specifications">
      <SectionTitle label={t("Product specifications", "Технические характеристики")}
        title={standalone ? t("Specify your order.", "Подготовьте спецификацию.") : product.name[l]}>
        {t("Confirm the exact combination, drawing and tolerances for your SKU before purchase.", "Перед заказом подтвердите сочетание параметров, чертёж и допуски выбранного артикула.")}
      </SectionTitle>
      {!standalone && <div className="brand-actions mb-7">{actions}</div>}
      <div className="brand-data">
        <table>
          <caption className="sr-only">{t("Series reference options", "Справочные параметры серии")}</caption>
          <tbody>
            {product.specs.map(([label, value]) => <tr key={label[0]}>
              <th scope="row">{label[l]}</th><td>{ru ? value.replace(/(\d)\.(\d)/g, "$1,$2").replaceAll("mm", "мм") : value}</td>
            </tr>)}
            <tr><th scope="row">{t("SKU drawing and tolerances", "Чертёж и допуски")}</th><td>{t("Confirm for the selected SKU", "По выбранному артикулу")}</td></tr>
          </tbody>
        </table>
        <dl>
          {[
            [t("Surface finish", "Поверхность"), product.finish[l]],
            [t("Installation", "Монтаж"), product.installation[l]],
            [t("Applications", "Применение"), product.use[l]],
            [t("OEM and minimum order", "OEM и минимальный заказ"), product.slug.endsWith("-lvt")
              ? t("LVT reference MOQ is typically 1,000 m² per colour. Confirm with the selected SKU and packaging.", "Ориентир для LVT — 1 000 м² на цвет. Уточните минимум по артикулу и упаковке.")
              : t("Confirm order minimums and private-label options for your SKU, decor and quantity.", "Подтвердите минимальную партию и возможности маркировки по артикулу, декору и объёму.")],
            [t("Packing and loading", "Упаковка и загрузка"), t("Ask for carton counts, dimensions, gross weight and the pallet plan for your route.", "Запросите количество и размеры коробок, вес брутто и схему паллет по вашему маршруту.")],
          ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
      </div>
      <nav className="brand-related" aria-label={t("Purchasing resources", "Ресурсы для закупки")}>
        {product.slug === "spc-flooring" && <>
          <Link href={`/${locale}/spc-flooring/specs`} className="brand-text-link">{t("SPC technical guide", "Технические характеристики SPC")}</Link>
          <Link href={`/${locale}/lvt-flooring`} className="brand-text-link">{t("Compare LVT", "Сравнить с плиткой LVT")}</Link>
          <Link href={`/${locale}/spc-flooring-for-distributors`} className="brand-text-link">{t("Distributor supply", "Поставки дистрибьюторам")}</Link>
        </>}
        <Link href={`/${locale}/certifications`} className="brand-text-link">{t("Test documentation", "Протоколы испытаний")}</Link>
        <Link href={`/${locale}/oem-service`} className="brand-text-link">OEM / ODM</Link>
        <a href={getWhatsAppUrl(locale, product.name[l])} target="_blank" rel="noopener noreferrer" className="brand-text-link">WhatsApp ↗</a>
      </nav>
    </section>
    {standalone && <section className="brand-wrap pb-14">
      <SectionTitle title={t("Related products", "Другие серии")} />
      <div className="brand-rows">
        {related.map(item => <Link key={item.path} href={`/${locale}${item.path}`}><strong>{item.name[l]}</strong><span>{item.description[l]}</span><span aria-hidden="true">↗</span></Link>)}
      </div>
    </section>}
    <ProcurementCTA locale={locale} product={product.slug} />
  </div>;
}
