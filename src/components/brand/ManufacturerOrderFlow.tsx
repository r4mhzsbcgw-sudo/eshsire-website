import Link from "next/link";
import { SectionTitle, type ReviewLocale } from "./Editorial";

const stages = [
  {
    slug: "sample-video-confirmation",
    number: "01",
    title: ["Sample & colour approval", "Согласование образца и цвета"],
    copy: [
      "Review the selected decor, surface texture, thickness, wear layer and locking profile before placing the bulk order.",
      "До размещения основного заказа согласуем декор, текстуру поверхности, толщину, защитный слой и профиль замка.",
    ],
  },
  {
    slug: "specification-order-checklist",
    number: "02",
    title: ["Specification & order checklist", "Подтверждение спецификации и заказа"],
    copy: [
      "Confirm SKU, dimensions, quantities, accessories, carton marks and destination requirements in a written order checklist.",
      "Зафиксируем артикулы, размеры, количество, комплектующие, маркировку коробок и требования к доставке в заказном листе.",
    ],
  },
  {
    slug: "production-schedule-updates",
    number: "03",
    title: ["Production schedule", "График производства"],
    copy: [
      "Share the planned production window and expected completion date after the order details are approved.",
      "После утверждения заказа сообщим плановый период производства и ожидаемую дату завершения.",
    ],
  },
  {
    slug: "production-process-video-updates",
    number: "04",
    title: ["Production progress", "Ход производства"],
    copy: [
      "Provide factory photos or short videos at agreed milestones so buyers can follow the progress of their order.",
      "На согласованных этапах предоставим фотографии или короткие видео, чтобы покупатель видел ход выполнения заказа.",
    ],
  },
  {
    slug: "packaging-label-checking",
    number: "05",
    title: ["Packaging & label check", "Проверка упаковки и маркировки"],
    copy: [
      "Check carton artwork, product labels, barcodes and packing details against the approved requirements.",
      "Сверим дизайн коробок, этикетки, штрихкоды и параметры упаковки с утверждёнными требованиями.",
    ],
  },
  {
    slug: "pre-shipment-quality-confirmation",
    number: "06",
    title: ["Pre-shipment quality inspection", "Контроль качества перед отгрузкой"],
    copy: [
      "Check agreed product details and visible quality points before the goods leave the factory; share records as arranged.",
      "До отправки проверим согласованные параметры продукции и видимые показатели качества; предоставим записи по договорённости.",
    ],
  },
  {
    slug: "loading-photos-video-records",
    number: "07",
    title: ["Container loading records", "Фото- и видеозапись загрузки контейнера"],
    copy: [
      "Share loading photos or videos and confirm carton or pallet counts according to the shipment plan.",
      "Предоставим фотографии или видео загрузки и сверим количество коробок или паллет с планом отгрузки.",
    ],
  },
  {
    slug: "after-sales-reorder-follow-up",
    number: "08",
    title: ["After-sales & repeat orders", "Послепродажное сопровождение и повторные заказы"],
    copy: [
      "Keep approved specifications and packaging references available to support issue handling, replenishment and future orders.",
      "Сохраним согласованные спецификации и данные об упаковке для решения вопросов, пополнения запасов и будущих заказов.",
    ],
  },
] as const;

export function ManufacturerOrderFlow({ locale }: { locale: ReviewLocale }) {
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;

  return (
    <section id="order-follow-up" className="brand-dark brand-orderflow">
      <div className="brand-wrap">
        <SectionTitle
          label={t("Order follow-up & quality control", "Сопровождение заказа и контроль качества")}
          title={t("From sample approval to container loading.", "От утверждения образца до загрузки контейнера.")}
        >
          {t(
            "A clear eight-step workflow helps overseas buyers understand what is confirmed, what is being produced and what is checked before dispatch. Photo and video updates are shared at agreed milestones.",
            "Понятный процесс из восьми этапов помогает зарубежным покупателям видеть, что согласовано, что находится в производстве и что проверяется перед отгрузкой. Фото- и видеообновления предоставляются на согласованных этапах."
          )}
        </SectionTitle>

        <div className="brand-orderflow__grid">
          {stages.map((stage) => (
            <Link href={`/${locale}/cases/${stage.slug}`} className="brand-orderflow__item" key={stage.number}>
              <span className="brand-orderflow__number">{stage.number}</span>
              <h3>{stage.title[ru ? 1 : 0]}</h3>
              <p>{stage.copy[ru ? 1 : 0]}</p>
              <span className="brand-orderflow__more">{t("View step details", "Подробнее об этапе")} ↗</span>
            </Link>
          ))}
        </div>
        <p className="brand-orderflow__note">
          {t(
            "Inspection scope and records depend on the product, approved specification and order agreement.",
            "Объём проверки и состав записей зависят от продукции, утверждённой спецификации и условий заказа."
          )}
        </p>
      </div>
    </section>
  );
}
