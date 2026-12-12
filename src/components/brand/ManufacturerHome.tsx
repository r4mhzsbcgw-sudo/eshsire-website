import Link from "next/link";
import { Masthead, Picture, ProcurementCTA, SectionTitle, type ReviewLocale } from "./Editorial";
import { ManufacturerFactoryProof } from "./ManufacturerFactoryProof";
import { ManufacturerOrderFlow } from "./ManufacturerOrderFlow";
import { ManufacturerApplications } from "./ManufacturerApplications";

export function ManufacturerHome({ locale }: { locale: ReviewLocale }) {
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;
  const to = (path: string) => `/${locale}${path}`;

  const categories: Array<{ title: string; copy: string; path: string; photo?: string; alt?: string; visual?: string }> = [
    {
      title: t("SPC flooring", "Напольные покрытия SPC"),
      copy: t("Rigid-core click flooring for distributors, importers and commercial projects.", "Жёсткие замковые покрытия для дистрибьюторов, импортёров и коммерческих проектов."),
      path: "/spc-flooring",
      photo: "/images/content-library/spc-flooring/spc-flooring-spc-img-0001-cfa4054a.webp",
      alt: t("SPC flooring planks and finished product boards", "Планки и готовые панели напольного покрытия SPC"),
    },
    {
      title: t("LVT flooring", "Виниловые покрытия LVT"),
      copy: t("Dryback, self-adhesive, loose-lay and click systems. Confirm each specification by SKU.", "Клеевые, самоклеящиеся, свободно укладываемые и замковые системы. Характеристики подтверждаются по артикулу."),
      path: "/lvt-flooring",
      visual: "lvt",
    },
    {
      title: t("Decorative wall panels", "Декоративные стеновые панели"),
      copy: t("SPC, WPC, bamboo-fibre and carbon-crystal wall panel options with matching trims.", "Панели SPC, WPC, из бамбукового волокна и карбон-кристалла с подходящими профилями."),
      path: "/wall-panels",
      photo: "/images/home/wall-panels/wpc-wall-panel-stack.png",
      alt: t("Stacked WPC decorative wall panel profiles showing the hollow core", "Сложенные декоративные стеновые панели WPC с видимой внутренней структурой"),
    },
    {
      title: t("PVC ceiling panels", "Потолочные панели ПВХ"),
      copy: t("Ceiling profiles and matching finishing accessories for interior supply.", "Потолочные профили и подходящие отделочные аксессуары для интерьерных проектов."),
      path: "/products/pvc-ceiling-panels",
      photo: "/images/products/wall-panels/cards/pvc-ceiling-panels.png",
      alt: t("PVC ceiling panel product range", "Ассортимент потолочных панелей ПВХ"),
    },
    {
      title: t("Profiles & accessories", "Профили и аксессуары"),
      copy: t("Skirting, transition profiles, trims and coordinated installation accessories.", "Плинтусы, переходные профили, отделочные элементы и монтажные аксессуары."),
      path: "/accessories",
      photo: "/images/home/accessories.jpg",
      alt: t("Flooring and wall panel profiles and accessories", "Профили и аксессуары для напольных покрытий и стеновых панелей"),
    },
  ];

  return (
    <div className="brand-surface">
      <Masthead
        home
        label={t("ESHSIRE · China Manufacturer", "ESHSIRE · Производитель в Китае")}
        title={t("Flooring and wall panels, built for global supply.", "Напольные покрытия и стеновые панели для мировых рынков.")}
        description={t(
          "Explore ESHSIRE SPC flooring, LVT, decorative wall panels and PVC ceilings. Review real factory work, product applications and the order follow-up process before you request a quotation.",
          "Познакомьтесь с продукцией ESHSIRE: SPC, LVT, декоративными стеновыми панелями и потолками ПВХ. Изучите производство, варианты применения продукции и сопровождение заказа до отправки."
        )}
        photo={{
          src: "/images/home/factory/01-production.jpg",
          alt: t("ESHSIRE factory production line", "Производственная линия завода ESHSIRE"),
          position: "center center",
        }}
        caption={t("ESHSIRE · Production floor", "ESHSIRE · Производственный цех")}
        actions={
          <>
            <a className="brand-action" href="#product-range">{t("Explore product range", "Каталог продукции")} <span aria-hidden="true">→</span></a>
            <a className="brand-action brand-action--secondary" href={to("/contact#quote-form")}>{t("Request a quotation", "Запросить расчёт")} <span aria-hidden="true">→</span></a>
          </>
        }
      />

      <div className="brand-proof">
        <div className="brand-wrap brand-proof__inner">
          <Link href={to("/factory")}>{t("Factory & quality control", "Завод и контроль качества")} <span aria-hidden="true">↗</span></Link>
          <Link href="#project-applications">{t("Project applications", "Применение продукции")} <span aria-hidden="true">↗</span></Link>
          <Link href="#order-follow-up">{t("Order follow-up process", "Сопровождение заказа")} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>

      <section id="product-range" className="brand-wrap brand-section">
        <SectionTitle
          label={t("Product range", "Ассортимент продукции")}
          title={t("Explore the products we manufacture.", "Ознакомьтесь с нашей продукцией.")}
        >
          {t(
            "Start with the product category, compare the available systems and specifications, then request the catalogue, samples or a project quotation.",
            "Выберите категорию, сравните доступные системы и характеристики, затем запросите каталог, образцы или расчёт для проекта."
          )}
        </SectionTitle>
        <div className="brand-product-index">
          {categories.map((item) => (
            <Link href={to(item.path)} key={item.path} className="brand-product-index__item">
              {item.photo ? (
                <div className="brand-product-index__photo brand-product-index__photo--product">
                  <Picture photo={{ src: item.photo, alt: item.alt ?? item.title }} sizes="(max-width: 700px) 46vw, (max-width: 1100px) 48vw, 30vw" />
                </div>
              ) : (
                <div className="brand-product-index__photo brand-product-index__photo--lvt" aria-label="LVT flooring installation systems">
                  <div className="brand-lvt-visual">
                    <span className="brand-lvt-visual__eyebrow">LUXURY VINYL TILE</span>
                    <strong>LVT</strong>
                    <span className="brand-lvt-visual__rule" />
                    <span className="brand-lvt-visual__samples" aria-hidden="true">
                      <i /><i /><i />
                    </span>
                    <span className="brand-lvt-visual__systems">DRYBACK · SELF-ADHESIVE · LOOSE LAY · CLICK</span>
                  </div>
                </div>
              )}
              <h3>{item.title}</h3>
              <p>{item.copy}</p>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <ManufacturerFactoryProof locale={locale} />
      <ManufacturerApplications locale={locale} />
      <ManufacturerOrderFlow locale={locale} />

      <section className="brand-wrap brand-section">
        <SectionTitle
          label={t("International supply", "Международные поставки")}
          title={t("A supply model that fits your business.", "Формат поставки под вашу модель бизнеса.")}
        />
        <div className="brand-rows">
          {[
            [t("Distributors", "Дистрибьюторам"), t("Build a product range, confirm repeat-order specifications and coordinate private-label packaging.", "Сформируйте ассортимент, согласуйте параметры повторных заказов и упаковку под собственной маркой."), "/spc-flooring-for-distributors"],
            [t("Importers & wholesalers", "Импортёрам и оптовикам"), t("Plan quantities, carton details, export documents and container loading by destination.", "Спланируйте количество, упаковку, экспортные документы и загрузку контейнера с учётом направления поставки."), "/spc-flooring-container-loading"],
            [t("Project contractors", "Подрядчикам проектов"), t("Confirm product selection, samples, technical documents and delivery requirements for each project.", "Согласуйте выбор продукции, образцы, технические документы и условия доставки для каждого проекта."), "/contact?intent=samples#quote-form"],
          ].map(([label, copy, href]) => (
            <Link key={href} href={to(href)}>
              <strong>{label}</strong><span>{copy}</span><span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
      </section>

      <ProcurementCTA locale={locale} />
    </div>
  );
}
