import { notFound } from "next/navigation";
import { russianMetadata } from "@/components/pages/RussianEditorial";
import type { RussianPage } from "@/content/russian-products";
import policy from "../../../../services/ru-leads/privacy.json";

const path = "/privacy";
const page: RussianPage = {
  title: "Обработка данных при запросе предложения",
  description: "Какие сведения нужны ESHSIRE для расчёта и ответа на запрос и как управлять необязательной аналитикой.",
  sections: [],
};

export function generateMetadata({ params }: { params: { locale: string } }) {
  return params.locale === "ru" ? { ...russianMetadata(path, page, true), robots: { index: false, follow: true } } : {};
}

export default function PrivacyPage({ params }: { params: { locale: string } }) {
  if (params.locale !== "ru") notFound();
  const approved = process.env.VERCEL_ENV === "production" && process.env.RU_LEAD_ENTRY_APPROVED === "1";
  return <article className="section-padding pt-32 sm:pt-36">
    <h1 className="text-3xl font-bold">{page.title}</h1>
    {approved ? <p className="mt-5"><a className="text-accent underline" href={policy.publicNoticeUrl} rel="noreferrer">Действующая версия уведомления на сайте приёма заявок</a></p>
      : <p className="mt-5" data-notice-version={policy.pendingVersion}>{policy.pendingMessage}</p>}
    <p className="mt-5 text-industrial-light">Необязательная аналитика на этом сайте отключена до согласия. Согласие можно отозвать внизу страницы.</p>
  </article>;
}
