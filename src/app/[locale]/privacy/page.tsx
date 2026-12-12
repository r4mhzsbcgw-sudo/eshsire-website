import { notFound } from "next/navigation";
import { deploymentRobots } from "@/lib/robots";
import { RussianEditorial, russianMetadata } from "@/components/pages/RussianEditorial";
import type { RussianPage } from "@/content/russian-products";

const path = "/privacy";
const page: RussianPage = {
  title: "Обработка данных при запросе предложения",
  description: "Какие сведения нужны ESHSIRE для расчёта и ответа на запрос и как управлять необязательной аналитикой.",
  sections: [
    ["Данные заявки", "Форма запрашивает контакт, компанию, страну, интересующий продукт, объём и пункт поставки. Эти сведения нужны, чтобы подготовить ответ по вашему запросу. Не указывайте паспортные, платёжные и иные сведения, не относящиеся к закупке."],
    ["Получатели и ограничения", "Заявка может быть принята только через настроенный канал хранения. Исходное содержимое не направляется автоматически в CRM или ИИ. В версии для проверки используйте только вымышленные данные."],
    ["Аналитика", "Данные из полей формы не передаются в события статистики. Настройка Яндекс Метрики отделена от отправки заявки; её можно изменить внизу страницы."],
    ["Вопросы об обработке", "За информацией об обработке или удалении сведений обратитесь через указанный на сайте адрес отдела продаж. Не отправляйте документы, удостоверяющие личность, в переписке."],
  ],
};

export function generateMetadata({ params }: { params: { locale: string } }) {
  return params.locale === "ru" ? { ...russianMetadata(path, page, true), robots: deploymentRobots({ index: false, follow: true }) } : {};
}

export default function PrivacyPage({ params }: { params: { locale: string } }) {
  if (params.locale !== "ru") notFound();
  return <RussianEditorial page={page} path={path} />;
}
