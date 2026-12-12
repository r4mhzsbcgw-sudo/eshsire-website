export type RealProjectReference = {
  slug: string;
  title: { en: string; ru: string };
  category: { en: string; ru: string };
  product: { en: string; ru: string };
  summary: { en: string; ru: string };
  productPath: "/spc-flooring" | "/wall-panels";
  thumb: string;
  banner: string;
  gallery: string[];
};

const projectImages = (slug: string) => ({
  thumb: `/images/projects/${slug}/thumb.jpg`,
  banner: `/images/projects/${slug}/banner.jpg`,
  gallery: [
    `/images/projects/${slug}/content-1.jpg`,
    `/images/projects/${slug}/content-2.jpg`,
    `/images/projects/${slug}/content-3.jpg`,
    `/images/projects/${slug}/ending.jpg`,
  ],
});

/**
 * Existing project-reference photo sets in the repository.
 * These pages deliberately avoid inventing customer names, quantities,
 * specifications, dates or performance claims that are not recorded here.
 */
export const REAL_PROJECTS: RealProjectReference[] = [
  {
    slug: "africa-distributor",
    ...projectImages("africa-distributor"),
    title: { en: "Africa Distributor Supply", ru: "Поставка для дистрибьютора в Африке" },
    category: { en: "Distribution", ru: "Дистрибуция" },
    product: { en: "SPC flooring supply", ru: "Поставка напольных покрытий SPC" },
    summary: {
      en: "A project reference for distributor-oriented flooring supply. Product series, specifications, private-label packaging and shipment details are confirmed against each buyer’s order.",
      ru: "Пример поставки напольных покрытий для дистрибьюторского канала. Серии, характеристики, упаковка под собственной маркой и условия отгрузки согласуются для каждого заказа.",
    },
    productPath: "/spc-flooring",
  },
  {
    slug: "middle-east-hotel",
    ...projectImages("middle-east-hotel"),
    title: { en: "Middle East Hotel Interior", ru: "Интерьер отеля на Ближнем Востоке" },
    category: { en: "Hospitality", ru: "Гостиничные проекты" },
    product: { en: "Flooring for hotel interiors", ru: "Напольные покрытия для интерьеров отелей" },
    summary: {
      en: "A hospitality application reference showing flooring in a hotel setting. Final decor, wear layer, installation details and order quantities are selected for the project requirements.",
      ru: "Пример применения напольных покрытий в гостиничном интерьере. Декор, защитный слой, способ монтажа и объём поставки подбираются под требования проекта.",
    },
    productPath: "/spc-flooring",
  },
  {
    slug: "school-flooring",
    ...projectImages("school-flooring"),
    title: { en: "School Flooring Reference", ru: "Напольные покрытия для школы" },
    category: { en: "Education", ru: "Образовательные объекты" },
    product: { en: "Flooring for education spaces", ru: "Напольные покрытия для образовательных помещений" },
    summary: {
      en: "An education-space application reference. Product selection should be checked against the project's traffic, maintenance, fire and local compliance requirements.",
      ru: "Пример применения напольных покрытий в образовательных помещениях. Подбор продукции необходимо сверять с требованиями проекта по нагрузке, уходу, пожарным и местным нормам.",
    },
    productPath: "/spc-flooring",
  },
  {
    slug: "europe-apartment",
    ...projectImages("europe-apartment"),
    title: { en: "European Apartment Interior", ru: "Интерьер квартиры в Европе" },
    category: { en: "Residential", ru: "Жилые помещения" },
    product: { en: "Residential flooring", ru: "Напольные покрытия для жилых помещений" },
    summary: {
      en: "A residential interior reference for flooring selection. Color, surface texture, thickness and underlay options are confirmed for the intended room and installation method.",
      ru: "Пример напольного покрытия для жилого интерьера. Цвет, текстура, толщина и подложка согласуются с назначением помещения и способом монтажа.",
    },
    productPath: "/spc-flooring",
  },
  {
    slug: "commercial-office",
    ...projectImages("commercial-office"),
    title: { en: "Commercial Office Flooring", ru: "Напольные покрытия для офиса" },
    category: { en: "Commercial", ru: "Коммерческие помещения" },
    product: { en: "Flooring for office interiors", ru: "Напольные покрытия для офисных интерьеров" },
    summary: {
      en: "A commercial-interior reference. The appropriate flooring series and wear layer are selected after reviewing expected foot traffic, cleaning routines and project specifications.",
      ru: "Пример применения напольных покрытий в коммерческом интерьере. Серия и защитный слой подбираются с учётом проходимости, уборки и спецификации проекта.",
    },
    productPath: "/spc-flooring",
  },
  {
    slug: "southeast-asia-distributor",
    ...projectImages("southeast-asia-distributor"),
    title: { en: "Southeast Asia Distributor Supply", ru: "Поставка для дистрибьютора в Юго-Восточной Азии" },
    category: { en: "Distribution", ru: "Дистрибуция" },
    product: { en: "SPC flooring supply", ru: "Поставка напольных покрытий SPC" },
    summary: {
      en: "A distributor supply reference for buyers developing a local flooring range. Product mix, color selection, carton marking and repeat-order details are agreed before production.",
      ru: "Пример поставки для дистрибьютора, формирующего местный ассортимент напольных покрытий. Ассортимент, цвета, маркировка коробок и условия повторных заказов согласуются до производства.",
    },
    productPath: "/spc-flooring",
  },
  {
    slug: "hospital-flooring",
    ...projectImages("hospital-flooring"),
    title: { en: "Hospital Flooring Reference", ru: "Напольные покрытия для больницы" },
    category: { en: "Healthcare interiors", ru: "Медицинские интерьеры" },
    product: { en: "Flooring application reference", ru: "Пример применения напольных покрытий" },
    summary: {
      en: "A healthcare-interior application reference. Any proposed product must be checked against the facility’s hygiene, slip-resistance, fire and regulatory requirements before specification.",
      ru: "Пример применения напольных покрытий в медицинском интерьере. Перед включением в спецификацию необходимо проверить соответствие требованиям объекта по гигиене, противоскольжению, пожарной безопасности и нормам.",
    },
    productPath: "/spc-flooring",
  },
  {
    slug: "villa-wpc-wall-panel",
    ...projectImages("villa-wpc-wall-panel"),
    title: { en: "Villa WPC Wall Panel Reference", ru: "Отделка виллы стеновыми панелями WPC" },
    category: { en: "Wall panels", ru: "Стеновые панели" },
    product: { en: "WPC wall panel application", ru: "Применение стеновых панелей WPC" },
    summary: {
      en: "A villa-interior reference for decorative wall panels. Panel profile, color, trim and installation details are selected according to the design and site conditions.",
      ru: "Пример декоративной отделки стен в вилле. Профиль панели, цвет, отделочные элементы и монтаж подбираются по дизайн-проекту и условиям объекта.",
    },
    productPath: "/wall-panels",
  },
];

export function getRealProject(slug: string): RealProjectReference | undefined {
  return REAL_PROJECTS.find((project) => project.slug === slug);
}
