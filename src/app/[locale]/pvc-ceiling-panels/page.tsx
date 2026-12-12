import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Action, Masthead, Picture, ProcurementCTA, SectionTitle, type ReviewLocale } from "@/components/brand/Editorial";
import { buildPageMetadata } from "@/lib/seo";
import { isLocale } from "@/i18n/locales";

const path = "/pvc-ceiling-panels";
const titleEn = "PVC Ceiling Panels for Interior Supply | ESHSIRE";
const descriptionEn = "PVC ceiling panel supply with matching finishing profiles for distributors, importers and interior projects.";

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const { locale } = params;
  if (!isLocale(locale) || (locale !== "en" && locale !== "ru")) return {};
  const ru = locale === "ru";
  return buildPageMetadata({
    locale,
    path,
    title: ru ? "Потолочные панели ПВХ для интерьерных проектов | ESHSIRE" : titleEn,
    description: ru
      ? "Поставка потолочных панелей ПВХ и подходящих отделочных профилей для дистрибьюторов, импортёров и интерьерных проектов."
      : descriptionEn,
    ogImage: "/images/products/wall-panels/cards/pvc-ceiling-panels.png",
  });
}

export default function PvcCeilingPanelsPage({ params }: { params: { locale: string } }) {
  const { locale } = params;
  if (!isLocale(locale) || (locale !== "en" && locale !== "ru")) notFound();
  const ru = locale === "ru";
  const t = (en: string, russian: string) => ru ? russian : en;

  return (
    <div className="brand-surface">
      <Masthead
        label={t("ESHSIRE · Product range", "ESHSIRE · Ассортимент продукции")}
        title={t("PVC ceiling panels.", "Потолочные панели ПВХ.")}
        description={t(
          "PVC ceiling panels and matching finishing profiles for distributors, importers and interior supply projects. Confirm dimensions, thickness and accessories for your order.",
          "Потолочные панели ПВХ и подходящие отделочные профили для дистрибьюторов, импортёров и интерьерных проектов. Согласуйте размеры, толщину и комплектующие для вашего заказа."
        )}
        photo={{
          src: "/images/products/wall-panels/cards/pvc-ceiling-panels.png",
          alt: t("PVC ceiling panel product range", "Ассортимент потолочных панелей ПВХ"),
        }}
        actions={
          <>
            <Action href={`/${locale}/contact?product=pvc-ceiling-panels#quote-form`}>{t("Request a quotation", "Запросить расчёт")}</Action>
            <Action href={`/${locale}/contact?product=pvc-ceiling-panels&intent=samples#quote-form`} secondary>{t("Request samples", "Запросить образцы")}</Action>
          </>
        }
      />
      <section className="brand-wrap brand-section">
        <SectionTitle
          label={t("Reference specifications", "Основные параметры")}
          title={t("Confirm the right panel and trim combination.", "Подберите панели и отделочные профили.")}
        >
          {t(
            "A common reference format is 250 × 2900 × 7 mm. Other thickness options can be discussed according to the selected series and order.",
            "Распространённый формат — 250 × 2900 × 7 мм. Другие варианты толщины можно согласовать в зависимости от выбранной серии и заказа."
          )}
        </SectionTitle>
        <div className="brand-project-spec">
          <div>
            <p className="brand-kicker">{t("Available thickness", "Доступная толщина")}</p>
            <h2>6 / 7 / 8 mm</h2>
          </div>
          <div>
            <p className="brand-kicker">{t("Reference dimensions", "Основной формат")}</p>
            <h2>250 × 2900 mm</h2>
          </div>
        </div>
        <div className="brand-related">
          <Link className="brand-text-link" href={`/${locale}/wall-panels`}>{t("Explore wall panels", "Стеновые панели")} ↗</Link>
          <Link className="brand-text-link" href={`/${locale}/accessories`}>{t("Explore profiles & accessories", "Профили и аксессуары")} ↗</Link>
        </div>
      </section>
      <ProcurementCTA locale={locale as ReviewLocale} product="pvc-ceiling-panels" />
    </div>
  );
}
