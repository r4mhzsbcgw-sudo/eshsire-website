import { notFound } from "next/navigation";
import { russianMetadata } from "@/components/pages/RussianEditorial";
import type { RussianPage } from "@/content/russian-products";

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
  return <article className="section-padding pt-32 sm:pt-36">
    <h1 className="text-3xl font-bold">{page.title}</h1>
    <p className="mt-5">Отдел продаж ESHSIRE использует указанные в запросе контакты, чтобы уточнить потребность и ответить на запрос. Укажите только рабочие контактные данные и параметры заказа.</p>
    <p className="mt-5">По вопросам обработки запроса напишите на <a className="text-accent underline" href="mailto:jason@eshsiregroup.com">jason@eshsiregroup.com</a>.</p>
    <p className="mt-5 text-industrial-light">Необязательная аналитика на этом сайте отключена до согласия. Согласие можно отозвать внизу страницы.</p>
  </article>;
}
