import Image from "next/image";
import Link from "next/link";
import { REAL_PROJECTS } from "@/content/real-projects";
import { SectionTitle, type ReviewLocale } from "./Editorial";

export function ManufacturerProjectReferences({ locale }: { locale: ReviewLocale }) {
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;

  return (
    <section id="project-references" className="brand-wrap brand-section">
      <SectionTitle
        label={t("Project references", "Примеры проектов")}
        title={t("See how our products are used.", "Посмотрите, как применяются наши материалы.")}
      >
        {t(
          "Explore existing project photo collections across distribution, hospitality, education, residential, commercial and wall-panel applications. Project specifications are confirmed individually.",
          "Посмотрите подборки фотографий по дистрибуции, гостиничным, образовательным, жилым и коммерческим объектам, а также по стеновым панелям. Спецификация каждого проекта согласуется отдельно."
        )}
      </SectionTitle>

      <div className="brand-case-grid">
        {REAL_PROJECTS.map((project) => (
          <Link
            key={project.slug}
            href={`/${locale}/projects/${project.slug}`}
            className="brand-case-card"
          >
            <div className="brand-case-card__photo">
              <Image
                src={project.thumb}
                alt={project.title[ru ? "ru" : "en"]}
                fill
                sizes="(max-width: 700px) 50vw, (max-width: 1100px) 50vw, 25vw"
              />
            </div>
            <div className="brand-case-card__body">
              <p className="brand-case-card__eyebrow">{project.category[ru ? "ru" : "en"]}</p>
              <h3>{project.title[ru ? "ru" : "en"]}</h3>
              <p>{project.product[ru ? "ru" : "en"]}</p>
              <span>{t("View project reference", "Посмотреть пример")} <span aria-hidden="true">↗</span></span>
            </div>
          </Link>
        ))}
      </div>
      <p className="brand-case-disclaimer">
        {t(
          "Project-reference images are presented for application context. Confirm technical suitability, specifications and compliance for each project before ordering.",
          "Фотографии представлены для демонстрации вариантов применения. Техническую пригодность, характеристики и соответствие требованиям необходимо проверять для каждого проекта до заказа."
        )}
      </p>
    </section>
  );
}
