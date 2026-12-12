import Link from "next/link";
import { brandPhotos, factoryStages } from "@/content/manufacturer-editorial";
import { Picture, SectionTitle, type ReviewLocale } from "./Editorial";

export function ManufacturerFactoryProof({ locale }: { locale: ReviewLocale }) {
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;

  return (
    <section id="factory-capabilities" className="brand-wrap brand-section">
      <SectionTitle
        label={t("Manufacturing & quality", "Производство и качество")}
        title={t("Real factory work, not stock promises.", "Реальное производство, а не рекламные обещания.")}
      >
        {t(
          "Review production, inspection, warehouse preparation, export packaging and container loading. Ask our team which records can be shared for your order.",
          "Посмотрите производство, контроль качества, подготовку склада, экспортную упаковку и загрузку контейнера. Уточните у нашей команды, какие материалы можно предоставить по вашему заказу."
        )}
      </SectionTitle>

      <div className="brand-factory-proof-grid">
        {factoryStages.map((stage) => {
          const title = stage.title[ru ? 1 : 0];
          return (
            <figure className="brand-factory-proof-card" key={stage.image}>
              <div className="brand-factory-proof-card__photo">
                <Picture photo={{ src: stage.image, alt: title }} sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 20vw" />
              </div>
              <figcaption>
                <h3>{title}</h3>
                <p>{stage.copy[ru ? 1 : 0]}</p>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <div className="brand-factory-proof__link">
        <Link href={`/${locale}/factory`} className="brand-text-link">
          {t("Explore factory capabilities", "Подробнее о производстве")} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
