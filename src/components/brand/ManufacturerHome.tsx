import Link from "next/link";
import { Action, Masthead, Picture, ProcurementCTA, SectionTitle, type ReviewLocale } from "./Editorial";
import { brandPhotos } from "@/content/manufacturer-editorial";

export function ManufacturerHome({ locale }: { locale: ReviewLocale }) {
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;
  const to = (path: string) => `/${locale}${path}`;
  const categories = [
    { title: t("SPC flooring", "Напольные покрытия SPC"), copy: t("Rigid-core click floors for distribution and projects.", "Жёсткие замковые полы для оптовых закупок и проектов."), path: "/spc-flooring", photo: brandPhotos.spcTexture },
    { title: t("LVT flooring", "Виниловая плитка LVT"), copy: t("Compare dryback and self-adhesive installation.", "Сравните клеевой и самоклеящийся монтаж."), path: "/lvt-flooring" },
    { title: t("Wall panels", "Стеновые панели"), copy: t("Explore WPC, bamboo fibre and carbon crystal panels.", "ДПК, бамбуковое волокно и панели Carbon Crystal."), path: "/wall-panels", photo: brandPhotos.panels },
    { title: t("PVC ceilings", "Потолки ПВХ"), copy: t("Compare profiles and matching perimeter trims.", "Подберите потолочный профиль и окантовку."), path: "/products/pvc-ceiling-panels", photo: "/images/products/wall-panels/cards/pvc-ceiling-panels.png" },
  ];
  return <div className="brand-surface">
    <Masthead home label={t("ESHSIRE · China Factory", "ESHSIRE · Завод в Китае")}
      title={t("Flooring & wall panels, direct from our factory.", "Полы и стеновые панели с нашего завода.")}
      description={t("SPC flooring, LVT and interior panels for importers, distributors and contractors. Specify your product, customize your packaging and plan delivery with ESHSIRE.", "SPC, LVT и интерьерные панели для импортёров, дистрибьюторов и подрядчиков. Согласуйте с ESHSIRE спецификацию, упаковку под своей маркой и поставку.")}
      photo={{ src: brandPhotos.spc, alt: t("Warm wood-look SPC floor in an interior setting", "SPC с тёплым древесным декором в интерьере") }}
      caption={t("SPC flooring · Interior application", "SPC · Пример применения")}
      actions={<><Action href="#product-range">{t("Explore products", "Выбрать продукцию")}</Action><Action href={to("/contact#quote-form")} secondary>{t("Request a quote", "Запросить расчёт")}</Action></>}
    />
    <div className="brand-proof">
      <div className="brand-wrap brand-proof__inner">
        <Link href={to("/factory")}>{t("Production & quality control", "Производство и контроль качества")} <span aria-hidden="true">↗</span></Link>
        <Link href={to("/oem-service")}>{t("OEM / ODM & private label", "OEM / ODM и частная марка")} <span aria-hidden="true">↗</span></Link>
        <Link href={to("/mixed-container-spc-flooring-wall-panels")}>{t("Export & mixed-container planning", "Экспорт и сборные контейнеры")} <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
    <section id="product-range" className="brand-wrap brand-section">
      <SectionTitle label={t("Product range", "Ассортимент")} title={t("Find the right surface.", "Подберите отделочные материалы.")}>
        {t("Compare installation, finish and series specifications before requesting samples.", "Сравните монтаж, отделку и характеристики серий перед запросом образцов.")}
      </SectionTitle>
      <div className="brand-product-index">
        {categories.map(item => <Link href={to(item.path)} key={item.path} className="brand-product-index__item">
          <div className={`brand-product-index__photo ${item.photo ? "" : "brand-visual-tile"}`}>
            {item.photo ? <Picture photo={{ src: item.photo, alt: "" }} sizes="(max-width: 700px) 46vw, 24vw" /> : "LVT"}
          </div>
          <h3>{item.title}</h3><p>{item.copy}</p><span aria-hidden="true">↗</span>
        </Link>)}
      </div>
    </section>
    <section className="brand-dark brand-feature">
      <div className="brand-wrap brand-feature__inner">
        <figure className="brand-feature__photo">
          <Picture photo={{ src: brandPhotos.factory, alt: t("SPC production equipment at the ESHSIRE China factory", "Производственное оборудование SPC на заводе ESHSIRE в Китае") }} />
        </figure>
        <div>
          <SectionTitle label={t("Inside our China factory", "На нашем заводе в Китае")} title={t("See how your order is made.", "Посмотрите, как готовят ваш заказ.")}>
            {t("Follow the order from the approved sample through production, inspection, packing and container loading.", "Проследите путь заказа от утверждённого образца до производства, проверки, упаковки и погрузки.")}
          </SectionTitle>
          <div className="brand-actions"><Action href={to("/factory")} secondary>{t("Explore the factory", "О заводе")}</Action></div>
        </div>
      </div>
    </section>
    <section className="brand-wrap brand-section">
      <SectionTitle label={t("International supply", "Международные поставки")} title={t("How are you buying?", "Как вы закупаете?")} />
      <div className="brand-rows">
        {[
          [t("Distributors", "Дистрибьюторам"), t("Build an assortment and confirm repeat-order specifications.", "Сформируйте ассортимент и закрепите параметры повторных заказов."), "/spc-flooring-for-distributors"],
          [t("Importers", "Импортёрам"), t("Confirm packing, documentation and loading by destination.", "Уточните упаковку, документы и загрузку по пункту назначения."), "/spc-flooring-container-loading"],
          [t("Project contractors", "Подрядчикам"), t("Confirm finishes, samples and documents for the selected SKU.", "Подтвердите отделку, образцы и документы по выбранному артикулу."), "/contact?intent=samples#quote-form"],
        ].map(([label, copy, href]) => <Link key={href} href={to(href)}><strong>{label}</strong><span>{copy}</span><span aria-hidden="true">↗</span></Link>)}
      </div>
    </section>
    <ProcurementCTA locale={locale} />
  </div>;
}
