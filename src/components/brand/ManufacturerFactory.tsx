import Link from "next/link";
import { Action, Masthead, Picture, ProcurementCTA, SectionTitle, type ReviewLocale } from "./Editorial";
import { brandPhotos, factoryStages } from "@/content/manufacturer-editorial";

export function ManufacturerFactory({ locale }: { locale: ReviewLocale }) {
  const ru = locale === "ru";
  const index = ru ? 1 : 0;
  const t = (en: string, russian: string) => ru ? russian : en;
  return <div className="brand-surface">
    <Masthead label={t("ESHSIRE · China Factory", "ESHSIRE · Завод в Китае")}
      title={t("Inside our China factory.", "На нашем заводе в Китае.")}
      description={t("See the SPC production line, quality checkpoints and export preparation. Ask us what you can review for your own order.", "Посмотрите линию SPC, этапы контроля и подготовку к экспорту. Уточните, какие материалы доступны по вашему заказу.")}
      photo={{ src: brandPhotos.factory, alt: t("The ESHSIRE SPC production floor", "Производственный цех SPC ESHSIRE") }}
      actions={<Action href="#production-process">{t("View the process", "Этапы производства")}</Action>} />
    <section id="production-process" className="brand-wrap brand-section">
      <SectionTitle label={t("Production & dispatch", "Производство и отгрузка")} title={t("From approved sample to shipment.", "От утверждённого образца до отгрузки.")} />
      <div className="brand-factory-grid">
        {factoryStages.map(stage => <figure key={stage.image} className="brand-factory-stage">
          <div className="brand-factory-stage__photo"><Picture photo={{ src: stage.image, alt: stage.title[index] }} sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 395px" /></div>
          <figcaption><h3>{stage.title[index]}</h3><p>{stage.copy[index]}</p></figcaption>
        </figure>)}
        <div className="brand-factory-stage brand-factory-stage--docs">
          <h3>{t("Order documentation", "Документы по заказу")}</h3>
          <p>{t("Specify the destination market and standard so we can identify the records and product reports relevant to your order.", "Укажите рынок и требуемый стандарт, чтобы подобрать документы и протоколы по вашему заказу.")}</p>
          <Link href={`/${locale}/certifications`} className="brand-text-link">{t("Review test documentation", "О протоколах испытаний")} <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </section>
    <ProcurementCTA locale={locale} />
  </div>;
}
