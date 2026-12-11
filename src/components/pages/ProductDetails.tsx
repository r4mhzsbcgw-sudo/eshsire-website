import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { getWhatsAppUrl } from "@/lib/config";
import { products } from "@/content/product-specifications";

type Product = (typeof products)[number];

export function ProductDetails({ product, locale, standalone = false }: {
  product: Product;
  locale: "en" | "ru";
  standalone?: boolean;
}) {
  const ru = locale === "ru";
  const l = Number(ru) as 0 | 1;
  const t = (en: string, russian: string) => ru ? russian : en;
  const Heading = standalone ? "h1" : "h2";
  const Subhead = standalone ? "h2" : "h3";
  const inquiry = `/${locale}/contact?product=${product.slug}&intent=`;
  const isLvt = product.slug.endsWith("-lvt");
  return (
    <section className={`section-padding ${standalone ? "pt-32 sm:pt-36" : ""}`}>
      <div className="mx-auto max-w-5xl space-y-8">
        <div className={standalone && product.image ? "grid gap-6 md:grid-cols-2" : ""}>
          <div className="space-y-4">
            <Heading className="text-3xl font-bold">{product.name[l]}</Heading>
            <p>{product.description[l]}</p>
            <div className="flex flex-wrap gap-3">
              <Button href={inquiry + "price#quote-form"}>{t("Request a Quote", "Запросить расчёт")}</Button>
              <Button href={inquiry + "samples#quote-form"} variant="outline">{t("Request Samples", "Запросить образцы")}</Button>
              <Button href={getWhatsAppUrl(locale, product.name[l])} variant="whatsapp" external>WhatsApp</Button>
            </div>
          </div>
          {standalone && product.image && <div className="relative aspect-[4/3]">
            <Image src={product.image} alt={product.name[l]} fill sizes="(max-width: 767px) 100vw, 480px" className="object-contain" priority />
          </div>}
        </div>
        <div>
          <Subhead className="mb-2 text-xl font-semibold">{t("Series specifications", "Характеристики серии")}</Subhead>
          <p className="mb-3">{t("Reference options by series. Request the combination, tolerances and drawing for the exact SKU.", "Справочные варианты серии. Запросите сочетание параметров, допуски и чертёж конкретного артикула.")}</p>
          <table className="w-full table-fixed text-left text-sm">
            <tbody>
              {product.specs.map(([label, value]) => <tr key={label[0]} className="border-b border-white/20">
                <th scope="row" className="w-[45%] p-2">{label[l]}</th><td className="break-words p-2">{ru ? value.replaceAll(".", ",").replaceAll("mm", "мм") : value}</td>
              </tr>)}
              <tr><th scope="row" className="p-2">{t("SKU drawing and tolerances", "Чертёж и допуски")}</th><td className="p-2">{t("Confirm for the selected SKU", "По выбранному артикулу")}</td></tr>
            </tbody>
          </table>
        </div>
        <dl className="grid gap-5 md:grid-cols-2">
          {[[t("Surface finish", "Поверхность"), product.finish[l]], [t("Installation", "Монтаж"), product.installation[l]], [t("Applications", "Применение"), product.use[l]], [
            t("OEM and minimum order", "OEM и минимальный заказ"),
            isLvt ? t("LVT reference MOQ is typically 1,000 m² per colour, subject to order confirmation. Confirm private-label packaging for the SKU.", "Ориентир для LVT — 1 000 м² на цвет. Минимальный объём и упаковку под вашей маркой согласуем по заказу.") :
            t("Submit your SKU, decor, quantity and carton artwork. Confirm MOQ and private-label options on the quote.", "Укажите артикул, декор, объём и макет коробки. Минимальную партию и возможности маркировки согласуем в предложении.")
          ], [
            t("Packaging and container loading", "Упаковка и загрузка контейнера"),
            t("Request units per carton, carton dimensions, gross weight and pallet plan. Calculate 20GP or 40HQ quantities from the packing list and route payload limits.", "Запросите количество в коробке, её размеры, вес брутто и схему паллет. Загрузку 20GP или 40HQ рассчитайте по упаковочному листу и ограничениям маршрута.")
          ], [
            t("Test documentation", "Протоколы испытаний"),
            t("Specify your market and required test standard. Request the relevant report for the selected product series and verify the laboratory, report number, date and scope.", "Укажите рынок и требуемый стандарт. Запросите протокол для выбранной серии и проверьте лабораторию, номер, дату и область действия.")
          ]].map(([label, value]) => <div key={label}><dt className="mb-1 font-semibold">{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <div>
          <Subhead className="mb-2 text-xl font-semibold">{t("Purchasing FAQ", "Вопросы о закупке")}</Subhead>
          <details className="border-b border-white/20 pb-3">
            <summary className="cursor-pointer py-2">{t("When are samples and bulk orders ready?", "Когда будут готовы образцы и партия?")}</summary>
            <p>{t("Samples usually take 7–15 days. Bulk production typically takes 20–30 days after sample approval. Special orders are confirmed separately.", "Образцы обычно готовятся 7–15 дней. Производство партии обычно занимает 20–30 дней после утверждения образца. Сроки специальных заказов согласуются отдельно.")}</p>
          </details>
          <details className="border-b border-white/20 pb-3">
            <summary className="cursor-pointer py-2">{t("What should I include in a sample request?", "Что указать в запросе образцов?")}</summary>
            <p>{t("Include the product series, reference decor, intended use, expected volume and destination.", "Укажите серию, желаемый декор, назначение, объём и место доставки.")}</p>
          </details>
        </div>
        <nav aria-label={t("Related products", "Другие товары")} className="flex flex-wrap gap-x-5 gap-y-2">
          {products.filter(item => item.slug !== product.slug).map(item =>
            <Link className="text-accent underline" key={item.slug} href={`/${locale}${item.path}`}>{item.name[l]}</Link>)}
        </nav>
      </div>
    </section>
  );
}
