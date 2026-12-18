import type { Locale } from "./locales";

export const spcSpecificationLabels: Record<Locale, string> = {
  en: "SPC Specifications", zh: "SPC 规格", es: "Especificaciones SPC",
  fr: "Caractéristiques du SPC", ar: "مواصفات أرضيات SPC", ru: "Характеристики SPC",
  de: "SPC-Spezifikationen", it: "Specifiche SPC", he: "מפרט SPC",
  id: "Spesifikasi SPC", ja: "SPC 製品仕様", ko: "SPC 제품 사양",
  pt: "Especificações SPC", th: "ข้อมูลจำเพาะ SPC", tr: "SPC Teknik Özellikleri",
  vi: "Thông số kỹ thuật SPC",
};

// Complete the short shared UI keys not provided by a language pack.
export const sharedNav = {
  de:["Zubehör","Fachartikel","Häufige Fragen","Produktunterlagen","Ressourcen","Sprache","Seitennavigation"],
  fr:["Accessoires","Articles","Questions fréquentes","Documentation","Ressources","Langue","Navigation du site"],
  ar:["الملحقات","المقالات","الأسئلة الشائعة","وثائق المنتج","الموارد","اللغة","التنقل في الموقع"],
  he:["אביזרים","מאמרים","שאלות נפוצות","מסמכי מוצר","משאבים","שפה","ניווט באתר"],
  id:["Aksesori","Artikel","Pertanyaan umum","Dokumen produk","Sumber daya","Bahasa","Navigasi situs"],
  it:["Accessori","Articoli","Domande frequenti","Documentazione","Risorse","Lingua","Navigazione del sito"],
  ja:["施工部材","記事","よくある質問","製品資料","資料","言語","サイトナビゲーション"],
  ko:["시공 부자재","기사","자주 묻는 질문","제품 문서","자료","언어","사이트 탐색"],
  pt:["Acessórios","Artigos","Perguntas frequentes","Documentação","Recursos","Idioma","Navegação do site"],
  ru:["Аксессуары","Статьи","Частые вопросы","Документы","Материалы","Язык","Разделы сайта"],
  th:["อุปกรณ์เสริม","บทความ","คำถามที่พบบ่อย","เอกสารผลิตภัณฑ์","แหล่งข้อมูล","ภาษา","เมนูเว็บไซต์"],
  tr:["Aksesuarlar","Makaleler","Sık sorulan sorular","Ürün belgeleri","Kaynaklar","Dil","Site gezinmesi"],
  vi:["Phụ kiện","Bài viết","Câu hỏi thường gặp","Tài liệu sản phẩm","Tài nguyên","Ngôn ngữ","Điều hướng trang"],
  zh:["配件","文章","常见问题","产品文件","资料","语言","网站导航"],
  es:["Accesorios","Artículos","Preguntas frecuentes","Documentación","Recursos","Idioma","Navegación del sitio"],
  en:["Accessories","Articles","FAQ","Product documentation","Resources","Language","Site navigation"],
} as const satisfies Record<Locale,readonly [string,string,string,string,string,string,string]>;

export function navigationLabels(locale: Locale) {
  const [, , , , , language, site] = sharedNav[locale];
  return {language,site};
}
