export type LandingPageSlug =
  | "spc-flooring-oem-manufacturer"
  | "spc-flooring-for-distributors"
  | "spc-flooring-container-loading"
  | "wall-panel-supplier-china"
  | "mixed-container-spc-flooring-wall-panels";

export type LandingPageContent = {
  slug: LandingPageSlug;
  title: string;
  description: string;
  image: string;
  sections: Array<{ title: string; items: string[] }>;
  faq: Array<{ q: string; a: string }>;
  cta: string;
  ctaDescription?: string;
  faqHeading?: string;
};

const commonWorkflow = [
  "Confirm product specification and target market",
  "Prepare samples, colors and packaging details",
  "Share production and quality check updates",
  "Plan packing, loading and export documents",
];

export const landingPages: Record<LandingPageSlug, LandingPageContent> = {
  "spc-flooring-oem-manufacturer": {
    slug: "spc-flooring-oem-manufacturer",
    title: "SPC Flooring OEM Manufacturer in China",
    description: "Plan a private-label SPC flooring order: specify plank construction, approve samples and agree on carton artwork before production.",
    image: "/images/content-library/spc-flooring/spc-flooring-04-stock-211e96fe.webp",
    sections: [
      { title: "Buyer pain points", items: ["Unclear specifications", "Packaging mismatch", "Unstable batch communication"] },
      { title: "Product options", items: ["4mm, 5mm and 6mm SPC flooring", "Wear layer and surface texture options", "Wood and stone-look colors"] },
      { title: "Eshsire solution", items: ["Factory-based supply", "OEM packaging support", "Export coordination for bulk orders"] },
      { title: "Quality control workflow", items: commonWorkflow },
      { title: "OEM / Packaging support", items: ["Private-label cartons", "Labels and barcodes", "Sample boards and catalog support"] },
      { title: "Container or shipment planning", items: ["20GP / 40HQ planning", "Pallet and carton checks", "Mixed loading with compatible products"] },
    ],
    faq: [
      { q: "Can you make private-label SPC flooring?", a: "Yes, after specifications, packaging and order quantities are confirmed." },
      { q: "Do you support sample confirmation?", a: "Yes, samples and approved color references are used before bulk production." },
    ],
    cta: "Request SPC Factory Quote",
  },
  "spc-flooring-for-distributors": {
    slug: "spc-flooring-for-distributors",
    title: "SPC Flooring for Distributors and Importers",
    description: "Choose click-lock SPC flooring for your wholesale range. Compare decors, wear layers and sample options before requesting a distributor quote.",
    image: "/images/content-library/spc-flooring/spc-flooring-04-stock-211e96fe.webp",
    sections: [
      { title: "Buyer pain points", items: ["Price-positioning pressure", "Slow-moving inventory risk", "Need for stable reorder colors"] },
      { title: "Product options", items: ["Entry-level, balanced and premium thickness options", "Residential and commercial wear layers", "Private-label packaging"] },
      { title: "Eshsire solution", items: ["Specification comparison", "Catalog and color selection", "Factory quotation by order quantity"] },
      { title: "Quality control workflow", items: commonWorkflow },
      { title: "OEM / Packaging support", items: ["Distributor labels", "Barcode support", "Market-specific carton planning"] },
      { title: "Container or shipment planning", items: ["Container quantity planning", "Weight control", "Accessories and mixed product options"] },
    ],
    faq: [
      { q: "Which thickness should a distributor start with?", a: "5mm is often a balanced starting point, while 4mm and 6mm fit specific market positions." },
      { q: "Can I mix colors in one order?", a: "Mixed color planning can be discussed based on MOQ and production schedule." },
    ],
    cta: "Get SPC Flooring Catalog",
  },
  "spc-flooring-container-loading": {
    slug: "spc-flooring-container-loading",
    title: "SPC Flooring Container Loading and Pallet Planning",
    description: "Plan an SPC flooring container load using carton dimensions, pallet weights and the quantities on your packing list.",
    image: "/images/content-library/factory-process/factory-process-05-factory-00bf4033.webp",
    sections: [
      { title: "Buyer pain points", items: ["SPC flooring is heavy cargo", "Volume and weight limits differ", "Mixed products need loading sequence control"] },
      { title: "Product options", items: ["SPC flooring cartons", "Wall panels and PVC ceiling panels", "Accessories and trims"] },
      { title: "Eshsire solution", items: ["Loading quantity review", "Cargo weight planning", "Factory loading coordination"] },
      { title: "Quality control workflow", items: commonWorkflow },
      { title: "OEM / Packaging support", items: ["Carton markings", "Pallet labels", "Export packing checks"] },
      { title: "Container or shipment planning", items: ["20GP / 40HQ selection", "Heavy and light cargo mix", "Destination and port details"] },
    ],
    faq: [
      { q: "Can SPC flooring be mixed with lighter products?", a: "Yes, mixed planning can improve container utilization when weight is controlled." },
      { q: "What details are needed for a loading plan?", a: "Quantity, thickness, carton weight, pallet size, container type and destination details." },
    ],
    cta: "Ask for Container Loading Plan",
  },
  "wall-panel-supplier-china": {
    slug: "wall-panel-supplier-china",
    title: "WPC & Bamboo-Wood Fiber Wall Panel Supplier in China",
    description: "WPC and bamboo-wood fiber integrated wall-panel supply for distributors, builders and project buyers.",
    image: "/images/content-library/wall-panels/wall-panels-1784364374-8e7869af.webp",
    sections: [
      { title: "Buyer pain points", items: ["Different panel systems need matching accessories", "Colors and profiles must fit project style", "Mixed shipment planning is often required"] },
      { title: "Product options", items: ["Bamboo-wood fiber integrated wall panels", "WPC wall panels", "PVC and decorative wall panels", "PVC ceiling panels and accessories"] },
      { title: "Eshsire solution", items: ["Panel specification support", "Accessory matching", "Export packing and shipment coordination"] },
      { title: "Quality control workflow", items: commonWorkflow },
      { title: "OEM / Packaging support", items: ["Private-label packaging", "Color catalog support", "Profile and accessory matching"] },
      { title: "Container or shipment planning", items: ["Wall panels with accessories", "Mixed load with SPC flooring", "Packing and handling checks"] },
    ],
    faq: [
      { q: "What wall panel types are available?", a: "Bamboo-wood fiber integrated, WPC, PVC and decorative panel options can be discussed by project need, with ceiling panels and matching accessories." },
      { q: "Can wall panels ship with SPC flooring?", a: "Yes, mixed-container planning is available when loading details are confirmed." },
    ],
    cta: "Get Wall Panel Color Catalog",
  },
  "mixed-container-spc-flooring-wall-panels": {
    slug: "mixed-container-spc-flooring-wall-panels",
    title: "Mixed Container Supply: SPC Flooring, Wall Panels and PVC Ceiling Panels",
    description: "Build a mixed order of SPC flooring, wall panels, PVC ceiling panels and matching trims. Review quantities and packaging across product lines.",
    image: "/images/project-applications/mixed-container.webp",
    sections: [
      { title: "Buyer pain points", items: ["Multiple product lines from one shipment", "Heavy and light cargo balance", "Need for compatible packaging and documents"] },
      { title: "Product options", items: ["SPC flooring", "Wall panels", "PVC ceiling panels", "Trims and accessories"] },
      { title: "Eshsire solution", items: ["Mixed product list review", "Container utilization planning", "Factory communication and loading support"] },
      { title: "Quality control workflow", items: commonWorkflow },
      { title: "OEM / Packaging support", items: ["Coordinated labels", "Product-specific cartons", "Shipment marking support"] },
      { title: "Container or shipment planning", items: ["Cargo sequence planning", "Weight risk review", "Export delivery coordination"] },
    ],
    faq: [
      { q: "Why mix SPC flooring with wall panels?", a: "SPC uses weight capacity while lighter products can help improve space utilization." },
      { q: "Can accessories be included?", a: "Yes, accessories can be planned with the main product order." },
    ],
    cta: "Ask for Mixed Container Plan",
  },
};

export const landingPageSlugs = Object.keys(landingPages) as LandingPageSlug[];

export const russianSpcDistributorPage: LandingPageContent = {
  ...landingPages["spc-flooring-for-distributors"],
  title: "SPC-ламинат оптом из Китая от производителя",
  description: "Прямые поставки замковых SPC-покрытий с завода ESHSIRE в Китае. Подбор ассортимента, образцов, упаковки и условий для дистрибьюторов.",
  sections: [
    {
      title: "Ассортимент для дистрибьютора",
      items: [
        "Сравним ходовые конструкции 4, 5 и 6 мм с нужным защитным слоем и подложкой.",
        "Подберём декоры дерева и камня, фактуру и формат под ваш ассортимент.",
        "Подтвердим точную спецификацию и минимальный объём по каждому выбранному варианту.",
      ],
    },
    {
      title: "Образцы перед оптовым заказом",
      items: [
        "Подготовим выборку декоров и образцы согласованной конструкции.",
        "Зафиксируем согласованный декор, фактуру, толщину основы и подложку перед производством.",
        "Отдельно уточним срок, стоимость и способ отправки образцов.",
      ],
    },
    {
      title: "Упаковка под вашей маркой",
      items: [
        "Согласуем макет коробки, этикетку, штрихкод и маркировку паллет.",
        "Проверим требования к упаковке для первого заказа и для повторных поставок.",
        "Предоставим фото упаковки и информацию о партии перед отгрузкой.",
      ],
    },
    {
      title: "Расчёт партии и доставки",
      items: [
        "Укажите примерный объём в м², нужные декоры и город назначения.",
        "Рассчитаем количество коробок, вес партии и план загрузки для согласованного маршрута.",
        "Уточним доступные документы и сроки по выбранному артикулу до подтверждения заказа.",
      ],
    },
  ],
  faqHeading: "Вопросы по оптовой закупке",
  faq: [
    {
      q: "Можно ли начать с пробной партии?",
      a: "Да. Условия пробной партии зависят от конструкции, количества декоров и требований к упаковке. Запросите расчёт для вашего объёма.",
    },
    {
      q: "Можно ли заказать несколько декоров?",
      a: "Да. Перед заказом согласуем минимальный объём по каждому декору и распределение по коробкам и паллетам.",
    },
    {
      q: "Что нужно указать для расчёта?",
      a: "Достаточно названия компании, примерного объёма, города поставки и нужной конструкции. Если характеристики ещё не выбраны, предложим варианты.",
    },
    {
      q: "Какие документы доступны для поставки в Россию?",
      a: "Проверим документы по выбранному артикулу и требованиям проекта. Потребность в местных документах согласуем до заказа.",
    },
  ],
  cta: "Получить каталог и оптовый расчёт",
  ctaDescription: "Сообщите компанию, город поставки, предполагаемый объём и нужную спецификацию. Мы подберём варианты для расчёта.",
};
