import Image from "next/image";
import Link from "next/link";
import { PROJECT_APPLICATIONS, localizeApplication } from "@/content/project-applications";
import { getApplicationPath } from "@/config/projectApplications";
import { SectionTitle, type ReviewLocale } from "./Editorial";

const applicationImages: Record<string, string> = {
  "private-label-spc": "/images/project-applications/private-label-spc-packaging-card.webp",
  "hospitality-commercial": "/images/project-applications/hospitality-commercial.webp",
  "education-high-traffic": "/images/content-library/spc-flooring/spc-flooring-1784365386-164b5409.webp",
  "residential-renovation": "/images/project-applications/residential-renovation.webp",
  "office-retail": "/images/content-library/spc-flooring/spc-flooring-1784366149-a77c88a2.webp",
  "mixed-container": "/images/about/gallery/04.jpg",
  "public-spaces": "/images/content-library/spc-flooring/spc-flooring-1784365386-164b5409.webp",
  "wall-panels": "/images/project-applications/wall-panels.webp",
};

const applicationImageAlt: Record<string, string> = {
  "education-high-traffic": "SPC flooring plank sample for high-traffic selection",
  "office-retail": "SPC flooring plank surface and click-lock detail",
  "mixed-container": "Flooring cartons secured inside an export container",
  "public-spaces": "Light-colour SPC flooring sample for easy maintenance",
};

export function ManufacturerApplications({ locale }: { locale: ReviewLocale }) {
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;

  return (
    <section id="project-applications" className="brand-wrap brand-section">
      <SectionTitle
        label={t("Project applications & supply solutions", "Применение продукции и решения по поставкам")}
        title={t("Find a product solution for your project.", "Подберите решение для вашего проекта.")}
      >
        {t(
          "Explore application scenarios and supply models for distributors, hospitality, education, residential renovation, commercial interiors, mixed containers and wall-panel projects.",
          "Изучите варианты применения и модели поставок для дистрибьюторов, гостиниц, образовательных объектов, жилого ремонта, коммерческих интерьеров, смешанных контейнеров и стеновых панелей."
        )}
      </SectionTitle>

      <div className="brand-case-grid">
        {PROJECT_APPLICATIONS.map((card) => {
          const localized = localizeApplication(card, locale);
          const image = applicationImages[card.id] ?? card.cardImage;
          return (
            <Link
              key={card.id}
              href={getApplicationPath(locale, card.slug)}
              className="brand-case-card"
            >
              <div className="brand-case-card__photo">
                <Image
                  src={image}
                  alt={applicationImageAlt[card.id] ?? localized.alt}
                  fill
                  sizes="(max-width: 700px) 50vw, (max-width: 1100px) 50vw, 25vw"
                />
              </div>
              <div className="brand-case-card__body">
                <p className="brand-case-card__eyebrow">{localized.tag}</p>
                <h3>{localized.title}</h3>
                <p>{localized.description}</p>
                <span>{t("Explore solution", "Подробнее о решении")} <span aria-hidden="true">↗</span></span>
              </div>
            </Link>
          );
        })}
      </div>
      <p className="brand-case-disclaimer">
        {t(
          "Application images are illustrative and do not represent named or verified ESHSIRE customer case studies. Actual project photos and details are shared only where approved for publication.",
          "Изображения иллюстрируют варианты применения и не являются подтверждёнными кейсами конкретных клиентов ESHSIRE. Фотографии и сведения о реальных проектах публикуются только при наличии разрешения."
        )}
      </p>
    </section>
  );
}
