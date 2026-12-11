"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import { rememberRussianAttribution, russianAttribution } from "@/lib/ru-attribution";
import { russianGoal } from "@/components/RussianAnalytics";
import { products as catalog } from "@/content/product-specifications";

const products: Record<string, string> = {
  "spc-flooring": "Замковые покрытия SPC",
  "lvt-flooring": "Плитка LVT",
  "wall-panels": "Стеновые панели",
  "accessories": "Комплектующие",
  "oem": "Упаковка под своей маркой",
  "mixed-container": "Смешанный заказ",
  ...Object.fromEntries(catalog.map(product => [product.slug, product.name[1]])),
};

const errors: Record<string, string> = {
  invalid_fields: "Проверьте обязательные поля и отметку об ознакомлении. Затем повторите отправку.",
  contact_required: "Укажите адрес электронной почты или номер WhatsApp.",
  invalid_email: "Проверьте адрес электронной почты. Например: name@example.com.",
  invalid_whatsapp: "Укажите номер WhatsApp с кодом страны (от 8 до 15 цифр).",
  rate_limited: "Слишком много попыток. Попробуйте позже или свяжитесь с отделом продаж.",
  receiver_unavailable: "Не удалось подтвердить приём. Данные сохранены в полях формы: попробуйте отправить заявку ещё раз или обратитесь в отдел продаж.",
  receipt_conflict: "Не удалось сверить заявку с предыдущей попыткой. Чтобы не создать дубль, обратитесь в отдел продаж.",
};
const input = "ym-disable-keys mt-1 w-full rounded-lg border border-white/20 bg-industrial-dark px-3 py-3 text-base text-white focus:border-accent focus:outline-none";

export function RussianInquiryForm({ preview, available }: { preview: boolean; available: boolean }) {
  const search = useSearchParams();
  const preset = search.get("product") ?? "";
  const intentParam = search.get("intent");
  const presetIntent: "samples" | "price" | "catalog" = intentParam === "samples" || intentParam === "price" ? intentParam : "catalog";
  const [intentSelection, setIntentSelection] = useState({ preset: presetIntent, value: presetIntent });
  const intent = intentSelection.preset === presetIntent ? intentSelection.value : presetIntent;
  const [selection, setSelection] = useState({ preset, value: preset });
  const selected = selection.preset === preset ? selection.value : preset;
  const product = Object.prototype.hasOwnProperty.call(products, selected) ? selected : "";
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");
  const [error, setError] = useState("");
  const attempt = useRef<{ fingerprint: string; id: string }>();
  const busy = useRef(false);

  useEffect(() => { rememberRussianAttribution(); }, [search]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!available || busy.current) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!String(fields.email).trim() && !String(fields.whatsapp).trim()) {
      setError(errors.contact_required);
      return;
    }
    busy.current = true;
    setError("");
    setStatus("sending");
    try {
      const payload = { ...fields, intent, acknowledged: fields.acknowledged === "on", attribution: russianAttribution() };
      const fingerprint = JSON.stringify(payload);
      if (attempt.current?.fingerprint !== fingerprint) {
        attempt.current = { fingerprint, id: crypto.randomUUID() };
      }
      const response = await fetch("/api/ru-inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, submissionId: attempt.current.id }),
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true || result.received !== true) {
        setError(errors[result?.code] ?? errors.receiver_unavailable);
        setStatus("idle");
        return;
      }
      setStatus("success");
      if (!preview && result.firstReceipt === true && result.test === false) {
        trackEvent("generate_lead", { page_path: "/ru/contact", language: "ru", cta_location: "quote_form", product_interest: product, request_intent: intent });
        russianGoal("lead_submit_success", product, intent);
      }
    } catch {
      setError(errors.receiver_unavailable);
      setStatus("idle");
    } finally {
      busy.current = false;
    }
  }

  const fields = [
    ["name", "Имя", "name", 120], ["company", "Компания", "organization", 160],
    ["country", "Страна", "country-name", 100], ["quantity", "Ориентировочный объём", "off", 120],
    ["targetPort", "Город или порт доставки", "address-level2", 120],
  ] as const;

  return <section id="quote-form" className="glass-card scroll-mt-32 p-5 sm:p-7">
    <h2 className="text-2xl font-bold">{intent === "samples" ? "Получить образцы" : intent === "price" ? "Запросить цену" : "Получить каталог и оптовый расчёт"}</h2>
    {!available ? <p role="status" className="mt-5 text-industrial-light">
      {preview ? "Тестовая форма недоступна: тестовый канал приёма не подключён. Не вводите реальные данные." : "Форма временно недоступна. Воспользуйтесь контактами отдела продаж на этой странице."}
    </p> : status === "success" ? <p role="status" className="mt-5 text-accent">{preview ? "Тестовая заявка сохранена." : "Заявка принята. Отдел продаж свяжется с вами по указанному контакту."}</p> :
      <form action="/api/ru-inquiries" method="post" onSubmit={submit} className="ym-hide-content ym-disable-submit mt-4 space-y-4" aria-busy={status === "sending"}>
        <noscript><p className="text-sm text-amber-200">Для отправки через форму включите JavaScript или свяжитесь с отделом продаж.</p></noscript>
        {preview && <p className="rounded-lg border border-amber-300/30 p-3 text-sm text-amber-200">Тестовая версия: указывайте только вымышленные данные. Заявка помечается как [TEST].</p>}
        <p className="text-sm text-industrial-light">Поля со звёздочкой обязательны. Для ответа достаточно одного способа связи.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {fields.map(([name, label, autocomplete, limit]) => <label key={name} className="block text-sm">{label} *
            <input name={name} autoComplete={autocomplete} maxLength={limit} required className={input} />
          </label>)}
          <label className="block text-sm">Продукт *
            <select name="product" value={product} onChange={(event) => setSelection({ preset, value: event.target.value })} className={input} required>
              <option value="" disabled>Выберите продукт</option>
              {Object.entries(products).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block text-sm">Тип заявки
            <select name="intent" className={input} value={intent} onChange={event => setIntentSelection({ preset: presetIntent, value: event.target.value as typeof intent })}>
              <option value="price">Расчёт цены</option>
              <option value="samples">Образцы</option>
              <option value="catalog">Каталог</option>
            </select>
          </label>
          <label className="block text-sm">Электронная почта<input name="email" type="email" autoComplete="email" maxLength={254} className={input} /></label>
          <label className="block text-sm">WhatsApp с кодом страны<input name="whatsapp" type="tel" autoComplete="tel" maxLength={32} className={input} /></label>
        </div>
        <details className="rounded-lg border border-white/10 p-3">
          <summary className="cursor-pointer">Уточнить характеристики (необязательно)</summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {([["thickness", "Толщина", 80], ["wearLayer", "Защитный слой", 80], ["color", "Цвет или декор", 100], ["purchaseTime", "Когда планируете закупку", 120]] as const).map(([name, label, limit]) =>
              <label key={name} className="block text-sm">{label}<input name={name} maxLength={limit} className={input} /></label>)}
            <label className="block text-sm">Способ монтажа
              <select name="installation" className={input} defaultValue="">
                <option value="">Не выбран</option>
                {product !== "lvt-flooring" && <option value="click">Замковый</option>}
                {product !== "spc-flooring" && <><option value="dryback">На отдельный клей</option><option value="self-adhesive">Самоклеящаяся плитка</option></>}
              </select>
            </label>
            <label className="block text-sm sm:col-span-2">Другие требования<textarea name="notes" rows={3} maxLength={2000} className={input} /></label>
          </div>
        </details>
        <div hidden><label>Сайт<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="acknowledged" required className="mt-1" />
          <span>Я ознакомился с <Link href="/ru/privacy" target="_blank" className="underline">информацией об обработке данных</Link> для ответа на заявку. *</span>
        </label>
        {error && <p role="alert" className="text-sm text-red-200">{error}</p>}
        <button disabled={status === "sending"} type="submit" className="w-full rounded bg-accent px-5 py-3 font-bold text-industrial-dark disabled:opacity-60 sm:w-auto">
          {status === "sending" ? "Отправляем…" : "Отправить заявку"}
        </button>
      </form>}
  </section>;
}
