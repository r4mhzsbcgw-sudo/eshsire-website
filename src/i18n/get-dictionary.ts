import { sharedNav, spcSpecificationLabels } from "./navigation-labels";
import { localizeProducts } from "./localize-products";
import buyerCopy from "./buyer-copy.json";
import leadCopy from "./lead-copy.json";
import type { Locale } from "./locales";
import { en } from "./dictionaries/en";
import { zh } from "./dictionaries/zh";
import { es } from "./dictionaries/es";
import type { Dictionary } from "./dictionaries/en";
import { buildLocaleDictionary } from "./build-locale-dict";
import { localePacks } from "./packs";

const built: Partial<Record<Locale, Dictionary>> = {};

function getBuilt(locale: Locale): Dictionary {
  if (!built[locale]) {
    const pack = localePacks[locale];
    if (!pack) return en;
    const dict = buildLocaleDictionary(pack);
    const [accessories,blog,faq,certifications,resources] = sharedNav[locale];
    built[locale] = {...dict,
      meta: {...dict.meta, pages: {...dict.meta.pages, spcSpecs:spcSpecificationLabels[locale]}},
      nav:{...dict.nav,accessories,blog,faq,certifications},
      common:{...dict.common,resources,requestQuote:dict.common.requestQuote===en.common.requestQuote?dict.common.getQuote:dict.common.requestQuote},
      blog:{...dict.blog,
        emailUs:dict.blog.emailUs===en.blog.emailUs?dict.common.email:dict.blog.emailUs,
        ctaTitle:dict.blog.ctaTitle===en.blog.ctaTitle?dict.common.getQuote:dict.blog.ctaTitle,
        ctaDesc:dict.blog.ctaDesc===en.blog.ctaDesc?dict.home.cta.description:dict.blog.ctaDesc,
        getFreeQuote:dict.blog.getFreeQuote===en.blog.getFreeQuote?dict.common.getQuote:dict.blog.getFreeQuote},
      home:{...dict.home,quoteSection:dict.home.quoteSection.title===en.home.quoteSection.title
        ?{label:dict.common.sendInquiry,title:dict.common.getQuote,description:dict.home.cta.description}
        :dict.home.quoteSection},
    };
  }
  return built[locale]!;
}

const dictionaries: Record<Locale, Dictionary> = {
  en,
  zh,
  es: {...es,home:{...es.home,quoteSection:{label:"Suministro mayorista",title:"Solicitar cotización",description:"Cuéntenos qué producto necesita, la cantidad prevista y el destino de entrega."}}},
  ar: getBuilt("ar"),
  de: getBuilt("de"),
  fr: getBuilt("fr"),
  he: getBuilt("he"),
  id: getBuilt("id"),
  it: getBuilt("it"),
  ja: getBuilt("ja"),
  ko: getBuilt("ko"),
  pt: getBuilt("pt"),
  ru: getBuilt("ru"),
  th: getBuilt("th"),
  tr: getBuilt("tr"),
  vi: getBuilt("vi"),
};

for (const code of ["fr", "ar", "es", "ru"] as const) {
  const dict = dictionaries[code];
  const { tags, ...tracking } = buyerCopy[code].tracking;
  const project = dict.home.projects;
  const notes = code === "ru" ? [] : buyerCopy[code].notes;
  dict.home = { ...dict.home, projects: { ...project, ...tracking,
    items: project.items.map((item,i) => ({
      ...item, cardTags: tags[i] as [string,string,string],
      desc: notes[i] ?? item.desc,
    })),
  }};
  if (code === "ru") {
    dict.home.applications = { ...dict.home.applications, label:"Варианты поставки",
      description:"Выберите задачу и проверьте, какие данные нужны для подбора покрытия, упаковки и расчёта поставки.",
      exploreSolution:"Посмотреть условия", disclaimer:"Примеры применения материалов. Комплектацию согласуем по требованиям вашего проекта." };
    continue;
  }
  const { sections, info } = buyerCopy[code];
  dict.faq = { label: info[0], title: info[0], heroSubtitle: info[1],
    items: [...Object.values(sections).map(([, , , q, a]) => ({ q, a })), ...buyerCopy[code].questions] };
  dict.meta = { ...dict.meta, headings: { ...dict.meta.headings, faq: info[0] } };
}

for (const code of Object.keys(leadCopy) as (keyof typeof leadCopy)[]) {
  const dict = dictionaries[code];
  const copy = leadCopy[code];
  dict.contact = { ...dict.contact, formDesc: copy.formDesc, quoteForm: { ...dict.contact.quoteForm, ...copy.quoteForm } };
  const caption = code === "fr" ? "Catalogue, échantillons et devis pour votre projet." :
    code === "th" ? "แคตตาล็อก ตัวอย่าง และใบเสนอราคา OEM" : dict.contact.heroSubtitle;
  dict.contact.heroSubtitle = caption;
  dict.meta = { ...dict.meta, headings: { ...dict.meta.headings, contact:copy.quoteForm.title },
    seoTitles: { ...dict.meta.seoTitles, contact: copy.quoteForm.title + " | ESHSIRE" },
    pageDesc: { ...dict.meta.pageDesc, contact: copy.formDesc.replace("{name}", "Jason") } };
  if (code !== "fr" && code !== "ar") continue;
  const fr = code === "fr";
  dict.common = { ...dict.common, relatedPages: fr ? "Pages associées" : "صفحات ذات صلة" };
  dict.meta = { ...dict.meta, pages: { ...dict.meta.pages, accessories: dict.nav.accessories } };
  const name = fr ? "Guides d’achat de sols SPC" : "أدلة شراء أرضيات SPC";
  const summary = fr ? "Comparez les épaisseurs, préparez le chargement et vérifiez les lots avant leur départ." : "قارن السماكات وخطط لتحميل الحاوية وافحص الدفعات قبل الشحن.";
  dict.meta = { ...dict.meta, pages: { ...dict.meta.pages, blog: name }, headings: { ...dict.meta.headings, blog: name },
    seoTitles: { ...dict.meta.seoTitles, blog: name }, pageDesc: { ...dict.meta.pageDesc, blog: summary } };
  dict.blog = { ...dict.blog, label: name, listSubtitle: summary, readTimeUnit: fr ? "min de lecture" : "دقيقة للقراءة",
    ctaTitle:fr?"Demander des échantillons et un devis":"طلب العينات وعرض السعر",
    ctaDesc:fr?"Indiquez le produit, la quantité prévue et la destination de livraison.":"حدد المنتج والكمية المتوقعة ووجهة التسليم.",
    emailUs:fr?"Écrire par e-mail":"راسلنا بالبريد الإلكتروني",
    getFreeQuote:fr?"Demander un devis":"طلب عرض سعر" };
}

for (const code of ["es", "fr", "ar"] as const) localizeProducts(dictionaries[code], code);

export function getDictionarySync(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return getDictionarySync(locale);
}
