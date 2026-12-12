import { Action, Masthead, Picture, ProcurementCTA, SectionTitle, type ReviewLocale } from "./Editorial";
import type { RealProjectReference } from "@/content/real-projects";

export function ManufacturerProjectDetail({
  locale,
  project,
}: {
  locale: ReviewLocale;
  project: RealProjectReference;
}) {
  const ru = locale === "ru";
  const language = ru ? "ru" : "en";
  const t = (en: string, russian: string) => ru ? russian : en;
  const title = project.title[language];
  const product = project.product[language];

  return (
    <div className="brand-surface">
      <Masthead
        label={t("ESHSIRE · Project reference", "ESHSIRE · Пример проекта")}
        title={title}
        description={project.summary[language]}
        photo={{ src: project.banner, alt: title }}
        caption={product}
        actions={
          <>
            <Action href={`/${locale}${project.productPath}`}>{t("Explore this product", "Посмотреть продукцию")}</Action>
            <Action href={`/${locale}/contact?product=${project.productPath.slice(1)}#quote-form`} secondary>
              {t("Discuss your project", "Обсудить ваш проект")}
            </Action>
          </>
        }
      />

      <section className="brand-wrap brand-section">
        <SectionTitle
          label={project.category[language]}
          title={t("Project photo reference", "Фотографии проекта")}
        >
          {t(
            "These images provide application context. Product specifications, quantities, installation details and compliance requirements must be confirmed for the buyer’s own project.",
            "Эти фотографии показывают варианты применения. Характеристики продукции, объёмы, монтаж и требования соответствия необходимо согласовать для конкретного проекта покупателя."
          )}
        </SectionTitle>
        <div className="brand-project-gallery">
          {project.gallery.map((src, index) => (
            <figure className="brand-project-gallery__item" key={src}>
              <div><Picture photo={{ src, alt: `${title} — ${index + 1}` }} sizes="(max-width: 700px) 100vw, 50vw" /></div>
              <figcaption>{t("Project reference", "Пример проекта")} · {String(index + 1).padStart(2, "0")}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="brand-wrap brand-section brand-project-spec">
        <div>
          <p className="brand-kicker">{t("Product category", "Категория продукции")}</p>
          <h2>{product}</h2>
        </div>
        <p>
          {t(
            "Tell us the destination, application area, estimated quantity and required specification. ESHSIRE can then recommend the relevant product series and prepare a quotation.",
            "Сообщите страну поставки, область применения, ориентировочное количество и требуемые характеристики. После этого ESHSIRE сможет предложить подходящую серию и подготовить расчёт."
          )}
        </p>
      </section>

      <ProcurementCTA locale={locale} product={project.productPath.slice(1)} />
    </div>
  );
}
