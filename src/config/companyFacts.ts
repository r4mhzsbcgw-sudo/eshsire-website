import type { Locale } from "@/i18n/locales";
import { manufacturingYears } from "./manufacturer";

/** Canonical company facts — single source of truth for all public pages. */
export const companyFacts = {
  manufacturingExperience: {
    value: String(manufacturingYears),
    label: {
      en: "Manufacturing Experience",
      zh: "制造经验",
      es: "Experiencia en Fabricación",
      fr: "Expérience de fabrication",
      ar: "خبرة التصنيع",
      ru: "Производственный опыт",
    },
    headline: {
      en: "30 Years of Manufacturing Experience",
      zh: "30年制造经验",
      es: "30 años de experiencia en fabricación",
    },
  },
  factoryArea: {
    value: "QC",
    label: {
      en: "Batch Quality Checks",
      zh: "批次质检",
      es: "Control de calidad por lote",
      fr: "Contrôles qualité par lot",
      ar: "فحص الجودة حسب الدفعة",
      ru: "Контроль качества партии",
    },
    headline: {
      en: "Batch Quality Checks",
      zh: "批次质检",
      es: "Control de calidad por lote",
    },
  },
  exportMarkets: {
    value: "B2B",
    label: {
      en: "International Export Support",
      zh: "全球出口支持",
      es: "Soporte de exportación internacional",
      fr: "Accompagnement export international",
      ar: "دعم التصدير الدولي",
      ru: "Сопровождение международных поставок",
    },
    headline: {
      en: "International Export Support",
      zh: "全球出口支持",
      es: "Soporte de exportación internacional",
    },
  },
  oemOdm: {
    value: "OEM / ODM",
    label: {
      en: "Private Label & Custom Packaging",
      zh: "自有品牌包装与定制",
      es: "Marca Privada y Embalaje Personalizado",
      fr: "Marque privée et emballage sur mesure",
      ar: "علامة خاصة وتغليف مخصص",
      ru: "Private label и индивидуальная упаковка",
    },
  },
  coreProducts: [
    { en: "SPC Flooring", zh: "SPC 地板", es: "Suelos SPC" },
    { en: "Interior Wall Panels", zh: "室内墙板", es: "Paneles Murales Interiores" },
    { en: "PVC Ceiling Panels", zh: "PVC 吊顶板", es: "Paneles de Techo PVC" },
    { en: "Flooring Accessories", zh: "地板配件", es: "Accesorios para Suelos" },
  ],
  coreCapabilities: [
    {
      en: "Factory Production",
      zh: "工厂生产",
      es: "Producción en Fábrica",
    },
    {
      en: "OEM / ODM",
      zh: "OEM / ODM",
      es: "OEM / ODM",
    },
    {
      en: "Private Label Packaging",
      zh: "自有品牌包装",
      es: "Embalaje de Marca Privada",
    },
    {
      en: "Quality Inspection",
      zh: "质量检验",
      es: "Inspección de Calidad",
    },
    {
      en: "Mixed Container Planning",
      zh: "混装规划",
      es: "Planificación de Contenedores Mixtos",
    },
    {
      en: "Export Delivery Coordination",
      zh: "出口交付协同",
      es: "Coordinación de Entrega de Exportación",
    },
    {
      en: "Production Progress Photos and Videos",
      zh: "生产进度图片与视频",
      es: "Fotos y Videos del Progreso de Producción",
    },
  ],
  positioning: {
    primary: {
      en: "SPC Flooring & Wall Panel Manufacturer in China",
      zh: "中国 SPC 地板与墙板制造商",
      es: "Fabricante de Suelos SPC y Paneles Murales en China",
    },
    secondary: {
      en: "30 Years of Manufacturing Experience | OEM/ODM | Quality Control | Global Export Support",
      zh: "30年制造经验｜OEM/ODM｜质量检验｜全球出口支持",
      es: "30 años de experiencia | OEM/ODM | Control de Calidad | Soporte de Exportación Global",
    },
    description: {
      en: "Eshsire Group manufactures SPC flooring and interior wall panel solutions for distributors, importers and project buyers. We combine factory production, OEM customization, quality inspection, mixed-container planning and export delivery coordination in one workflow.",
      zh: "Eshsire Group 专注 SPC 地板、室内墙板及配套建材制造，为经销商、进口商和工程客户提供 OEM 定制、质量检验、混装规划、生产进度可视化和出口交付支持。",
      es: "Eshsire Group fabrica suelos SPC y paneles murales interiores para distribuidores, importadores y compradores de proyectos. Combinamos producción en fábrica, personalización OEM, inspección de calidad, planificación de contenedores mixtos y coordinación de exportación en un solo flujo.",
    },
  },
  factoryCoordination: {
    en: "Production, Quality & Loading Coordination",
    zh: "生产、质检与装柜协同",
    es: "Coordinación de Producción, Calidad y Carga",
  },
} as const;

export type LocalizedString = {
  en: string;
  zh: string;
  es: string;
  fr?: string;
  ar?: string;
  ru?: string;
};

export function tFact<T extends LocalizedString>(locale: Locale, obj: T): string {
  if (locale === "zh") return obj.zh;
  if (locale === "es") return obj.es;
  if (locale === "fr" && obj.fr) return obj.fr;
  if (locale === "ar" && obj.ar) return obj.ar;
  if (locale === "ru" && obj.ru) return obj.ru;
  return obj.en;
}

const yearUnit: Record<Locale, string> = {
  en:" Years", zh:" 年", ar:" عامًا", de:" Jahre", es:" años", fr:" ans",
  he:" שנים", id:" tahun", it:" anni", ja:"年", ko:"년", pt:" anos",
  ru:" лет", th:" ปี", tr:" yıl", vi:" năm",
};

const statLabels = {
  de:["Fertigungserfahrung","Qualitätsprüfung je Charge","Unterstützung beim Export","Eigenmarke und individuelle Verpackung"],
  he:["ניסיון בייצור","בקרת איכות לפי אצווה","סיוע ביצוא בינלאומי","מותג פרטי ואריזה מותאמת"],
  id:["Pengalaman produksi","Pemeriksaan mutu per batch","Dukungan ekspor internasional","Merek sendiri dan kemasan khusus"],
  it:["Esperienza di produzione","Controllo qualità per lotto","Assistenza per l’esportazione","Marchio privato e imballaggi personalizzati"],
  ja:["製造経験","ロットごとの品質検査","海外出荷のサポート","プライベートブランド・専用包装"],
  ko:["제조 경험","로트별 품질 검사","해외 수출 지원","자체 브랜드 및 맞춤 포장"],
  pt:["Experiência de fabricação","Controle de qualidade por lote","Apoio à exportação internacional","Marca própria e embalagem personalizada"],
  th:["ประสบการณ์การผลิต","ตรวจคุณภาพแต่ละล็อต","สนับสนุนการส่งออก","แบรนด์ลูกค้าและบรรจุภัณฑ์ตามสั่ง"],
  tr:["Üretim deneyimi","Parti bazında kalite kontrolü","Uluslararası ihracat desteği","Özel marka ve kişiye özel ambalaj"],
  vi:["Kinh nghiệm sản xuất","Kiểm tra chất lượng theo lô","Hỗ trợ xuất khẩu quốc tế","Nhãn riêng và bao bì tùy chỉnh"],
} as const satisfies Record<Exclude<Locale, keyof typeof companyFacts.factoryArea.label>,readonly [string,string,string,string]>;

/** Four stat cards for homepage Factory Strength bar */
export function getStatsBarItems(locale: Locale) {
  const f = companyFacts;
  const localized=statLabels[locale as keyof typeof statLabels];
  const items = [
    {
      value: f.manufacturingExperience.value + yearUnit[locale],
      label: tFact(locale, f.manufacturingExperience.label),
    },
    {
      value: f.factoryArea.value,
      label: tFact(locale, f.factoryArea.label),
    },
    {
      value: f.exportMarkets.value,
      label: tFact(locale, f.exportMarkets.label),
    },
    {
      value: f.oemOdm.value,
      label: tFact(locale, f.oemOdm.label),
    },
  ];
  return items.map((item,index)=>({...item,label:localized?.[index] ?? item.label}));
}

/** About page stat row */
export function getAboutStats(locale: Locale) {
  const f = companyFacts;
  return [
    {
      value: f.manufacturingExperience.value + yearUnit[locale],
      label: tFact(locale, f.manufacturingExperience.label),
    },
    {
      value: f.factoryArea.value,
      label: tFact(locale, f.factoryArea.label),
    },
    {
      value: f.exportMarkets.value,
      label: tFact(locale, f.exportMarkets.label),
    },
    {
      value: f.oemOdm.value,
      label: locale === "zh" ? "品牌定制支持" : locale === "es" ? "Soporte de Marca Privada" : "Private-Label Support",
    },
  ];
}

/** Factory page stat row */
export function getFactoryPageStats(locale: Locale) {
  const f = companyFacts;
  return [
    {
      value: f.manufacturingExperience.value + yearUnit[locale],
      label: tFact(locale, f.manufacturingExperience.label),
    },
    {
      value: f.factoryArea.value,
      label: tFact(locale, f.factoryArea.label),
    },
    {
      value: f.exportMarkets.value,
      label: tFact(locale, f.exportMarkets.label),
    },
    {
      value: locale === "zh" ? "全程" : locale === "es" ? "Integral" : "End-to-end",
      label: tFact(locale, f.factoryCoordination),
    },
  ];
}
