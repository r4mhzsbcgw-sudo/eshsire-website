import type { Locale } from "@/i18n/locales";

export const manufacturingYears = 30;

export const manufacturerPosition: Record<Locale, string> = {
  en: "Flooring manufacturer with our own factory in China",
  zh: "拥有中国自有工厂的地板制造商",
  ar: "مصنّع أرضيات نملك مصنعنا الخاص في الصين",
  de: "Bodenbelagshersteller mit eigenem Werk in China",
  es: "Fabricante de suelos con fábrica propia en China",
  fr: "Fabricant de revêtements de sol avec notre propre usine en Chine",
  he: "יצרן ריצוף עם מפעל בבעלותנו בסין",
  id: "Produsen lantai dengan pabrik sendiri di Tiongkok",
  it: "Produttore di pavimenti con un proprio stabilimento in Cina",
  ja: "中国に自社工場を持つ床材メーカー",
  ko: "중국에 자체 공장을 둔 바닥재 제조사",
  pt: "Fabricante de pisos com fábrica própria na China",
  ru: "Производитель напольных покрытий с собственным заводом в Китае",
  th: "ผู้ผลิตวัสดุปูพื้นที่มีโรงงานของตนเองในจีน",
  tr: "Çin’de kendi fabrikası olan zemin kaplaması üreticisi",
  vi: "Nhà sản xuất vật liệu lát sàn có nhà máy riêng tại Trung Quốc",
};

export const manufacturingExperience: Record<Locale, string> = {
  en: `${manufacturingYears} years of manufacturing experience`,
  zh: `${manufacturingYears} 年制造经验`,
  ar: `${manufacturingYears} عامًا من الخبرة في التصنيع`,
  de: `${manufacturingYears} Jahre Fertigungserfahrung`,
  es: `${manufacturingYears} años de experiencia en fabricación`,
  fr: `${manufacturingYears} ans d’expérience dans la fabrication`,
  he: `${manufacturingYears} שנות ניסיון בייצור`,
  id: `${manufacturingYears} tahun pengalaman produksi`,
  it: `${manufacturingYears} anni di esperienza nella produzione`,
  ja: `${manufacturingYears}年の製造経験`,
  ko: `${manufacturingYears}년의 제조 경험`,
  pt: `${manufacturingYears} anos de experiência em fabricação`,
  ru: `${manufacturingYears} лет производственного опыта`,
  th: `ประสบการณ์การผลิต ${manufacturingYears} ปี`,
  tr: `${manufacturingYears} yıllık üretim deneyimi`,
  vi: `${manufacturingYears} năm kinh nghiệm sản xuất`,
};

export function manufacturerDescription(locale: Locale) {
  return `ESHSIRE — ${manufacturerPosition[locale]}. ${manufacturingExperience[locale]}.`;
}
