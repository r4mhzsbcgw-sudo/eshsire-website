type Copy = readonly [english: string, russian: string];
type Specification = readonly [label: Copy, value: string];

type Product = {
  slug: string;
  path: string;
  name: Copy;
  description: Copy;
  installation: Copy;
  use: Copy;
  finish: Copy;
  image?: string;
  specs: readonly Specification[];
};

export const products: readonly Product[] = [
  {
    slug: "spc-flooring", path: "/spc-flooring",
    name: ["SPC Flooring", "Напольные покрытия SPC"],
    description: ["Rigid-core click flooring for wholesale orders and private-label assortments.", "Жёсткие напольные покрытия SPC для оптовых заказов и поставок под маркой заказчика."],
    installation: ["Floating click installation. Confirm the joint profile and substrate requirements for the selected model.", "Плавающая укладка на замках. Уточните профиль замка и требования к основанию для выбранной модели."],
    use: ["Residential interiors and commercial projects with SKU-specific traffic requirements.", "Жилые интерьеры и коммерческие проекты с подбором модели по нагрузке."],
    finish: ["Confirm decor, texture, embossing and backing against an approved sample.", "Согласуйте декор, текстуру, тиснение и подложку по образцу."],
    image: "/images/products/spc/featured.jpg",
    specs: [[["Thickness", "Толщина"], "3.5 / 3.85 / 4 / 5 / 6 / 6.2 / 8 mm"], [["Wear layer", "Защитный слой"], "0.2 / 0.3 / 0.5 / 0.7 mm"], [["IXPE", "Подложка IXPE"], "1 / 1.5 / 2 mm"], [["Common formats", "Распространённые форматы"], "1220 × 184 / 1220 × 151 / 600 × 1200 mm"], [["Click options", "Варианты замка"], "I4F / UNILIN / 2G"]],
  },
  {
    slug: "wpc-wall-panels", path: "/products/wpc-wall-panels",
    name: ["WPC Wall Panels", "Стеновые панели ДПК"],
    description: ["Interior wood-plastic composite panels for coordinated wall finishes.", "Панели из древесно-полимерного композита для отделки внутренних стен."],
    installation: ["Confirm the joint, fastening method and matching trims from the profile drawing.", "Подтвердите соединение, крепёж и подходящие планки по чертежу профиля."],
    use: ["Interior feature walls in residential, retail and hospitality projects.", "Акцентные стены в жилых, торговых и гостиничных интерьерах."],
    finish: ["Choose a decor and surface from samples for the selected profile.", "Выберите декор и поверхность по образцам выбранного профиля."],
    image: "/images/products/wall-panels/cards/wpc-wall-panels.png",
    specs: [[["Width", "Ширина"], "400 / 600 mm"], [["Length", "Длина"], "2440 / 2800 / 2900 / 3000 / 3050 mm"], [["Common thickness", "Распространённая толщина"], "8 mm"]],
  },
  {
    slug: "bamboo-charcoal-wall-panels", path: "/products/bamboo-charcoal-wall-panels",
    name: ["Bamboo Charcoal Wall Panels", "Стеновые панели с бамбуковым углём"],
    description: ["Interior decorative panels for projects specifying a bamboo charcoal panel series.", "Декоративные панели для помещений, где проектом предусмотрена серия с бамбуковым углём."],
    installation: ["Request the mounting guide for the selected board, substrate and trim system.", "Запросите инструкцию для выбранной панели, основания и системы планок."],
    use: ["Interior accent walls, subject to substrate and project requirements.", "Акцентные стены внутри помещений с учётом основания и требований проекта."],
    finish: ["Check the finish, edge and colour against a physical sample.", "Проверьте поверхность, кромку и цвет по физическому образцу."],
    specs: [],
  },
  {
    slug: "bamboo-fibre-wall-panels", path: "/products/bamboo-fibre-wall-panels",
    name: ["Bamboo Fibre Wall Panels", "Стеновые панели из бамбукового волокна"],
    description: ["Decorative bamboo-wood fibre wall panels for interior fit-outs and distribution.", "Декоративные панели из бамбуково-древесного волокна для отделки интерьеров и оптовых закупок."],
    installation: ["Confirm usable width, edge profile and fixing method against the selected wall system.", "Подтвердите полезную ширину, профиль кромки и крепление для выбранной системы."],
    use: ["Decorative interior walls and coordinated trims.", "Декоративная отделка стен и подбор доборных элементов."],
    finish: ["Review physical samples for decor, seam appearance and sheen.", "Проверьте декор, блеск и вид шва по физическим образцам."],
    specs: [],
  },
  {
    slug: "carbon-crystal-wall-panels", path: "/products/carbon-crystal-wall-panels",
    name: ["Carbon Crystal Wall Panels", "Стеновые панели Carbon Crystal"],
    description: ["Decorative carbon crystal panels for interior project orders.", "Декоративные панели Carbon Crystal для интерьерных проектов."],
    installation: ["Provide the substrate and layout. Confirm edge treatment and fixing method for the selected model.", "Укажите основание и раскладку. Подтвердите обработку кромок и крепление выбранной модели."],
    use: ["Interior decorative wall finishes, subject to project requirements.", "Декоративная отделка внутренних стен с учётом требований проекта."],
    finish: ["Check colour, texture and sheen against an approved sample.", "Сверьте цвет, текстуру и блеск с утверждённым образцом."],
    specs: [],
  },
  {
    slug: "spc-wall-panels", path: "/products/spc-wall-panels",
    name: ["SPC Wall Panels", "Стеновые панели SPC"],
    description: ["Decorative rigid SPC panels specified for walls.", "Жёсткие декоративные панели SPC для стен."],
    installation: ["The 3 mm panel does not support click-lock installation. Confirm compatible mounting and edge treatment for the exact SKU.", "Панели толщиной 3 мм не поддерживают замковый монтаж. Уточните крепление и обработку кромок для выбранного артикула."],
    use: ["Decorative interior walls and coordinated finishes for projects.", "Декоративные стены и согласованная отделка внутренних помещений."],
    finish: ["Compare the decor and sheen with matching trim samples.", "Сравните декор и блеск с образцами подходящих планок."],
    image: "/images/products/wall-panels/cards/spc-wall-panels.png",
    specs: [[["Panel format", "Формат панели"], "1220 × 2800 mm"], [["Thickness", "Толщина"], "3 / 6 mm"]],
  },
  {
    slug: "pvc-ceiling-panels", path: "/products/pvc-ceiling-panels",
    name: ["PVC Ceiling Panels", "Потолочные панели ПВХ"],
    description: ["PVC ceiling profiles for coordinated interior supply.", "Потолочные профили ПВХ для комплексной поставки материалов внутренней отделки."],
    installation: ["Confirm the support system, fastening points and perimeter trim for your profile.", "Уточните опорную систему, точки крепления и периметральный профиль."],
    use: ["Interior ceiling finishes in renovation and fit-out projects.", "Отделка потолков при ремонте и обустройстве помещений."],
    finish: ["Compare flat, grooved or wave profiles by sample where available.", "Сравните доступные плоские, рифлёные и волнистые профили по образцам."],
    image: "/images/products/wall-panels/cards/pvc-ceiling-panels.png",
    specs: [[["Common width × length × thickness", "Распространённый размер: ширина × длина × толщина"], "250 × 2900 × 7 mm"]],
  },
  {
    slug: "dryback-lvt", path: "/products/dryback-lvt",
    name: ["Dryback LVT Flooring", "Клеевая плитка LVT Dryback"],
    description: ["Luxury vinyl tile designed for adhesive applied on site.", "Виниловая плитка LVT для укладки на клей, наносимый на объекте."],
    installation: ["Dryback has no factory-applied adhesive. Use a compatible adhesive and verify substrate preparation, moisture and open time for the SKU.", "Клеевой слой на плитку не нанесён. Подберите совместимый клей и проверьте подготовку, влажность основания и открытое время по инструкции артикула."],
    use: ["Residential or commercial interiors with model-specific load and adhesive approval.", "Жилые или коммерческие помещения при подтверждении допустимой нагрузки и клея."],
    finish: ["Confirm design, texture and sheen using an approved sample.", "Согласуйте рисунок, текстуру и блеск по образцу."],
    specs: [[["Quoted thickness options", "Толщина по типовым предложениям"], "2 / 3 mm"], [["Common quoted wear layer", "Защитный слой по типовым предложениям"], "0.3 mm"], [["Maximum series format", "Максимальный формат серии"], "914.4 × 1219.2 mm"]],
  },
  {
    slug: "self-adhesive-lvt", path: "/products/self-adhesive-lvt",
    name: ["Self-Adhesive LVT Flooring", "Самоклеящаяся плитка LVT"],
    description: ["Peel-and-stick LVT with a factory-applied adhesive layer protected by a release liner.", "Плитка LVT с нанесённым на заводе клеевым слоем под защитной плёнкой."],
    installation: ["Peel the liner and place the tile on a suitable prepared substrate. Confirm the primer and installation instructions for the SKU.", "Снимите защитную плёнку и уложите плитку на подходящее подготовленное основание. Уточните требования к грунтовке по инструкции артикула."],
    use: ["Interior renovation where the product instructions approve the substrate and intended use.", "Ремонт помещений при соответствии основания и условий эксплуатации инструкции изделия."],
    finish: ["Confirm the top surface and adhesive backing on the exact sample.", "Проверьте поверхность и клеевой слой на образце выбранной модели."],
    specs: [],
  },
  {
    slug: "accessories", path: "/accessories",
    name: ["Flooring & Wall Panel Accessories", "Комплектующие для полов и стеновых панелей"],
    description: ["Finishing profiles and accessories matched to the flooring or panel system.", "Отделочные профили и комплектующие, подобранные к системе пола или стеновых панелей."],
    installation: ["Match the profile, channel depth and fixing method to the adjoining material.", "Сопоставьте профиль, глубину паза и крепление с прилегающим материалом."],
    use: ["Perimeters, transitions, corners and finishing details.", "Периметр, переходы, углы и отделка стыков."],
    finish: ["Confirm material and colour against the flooring or panel sample.", "Подтвердите материал и цвет по образцу пола или панели."],
    image: "/images/home/accessories/spc-accessories-grid.png",
    specs: [],
  },
];

export const productDetailRoutes = products.filter((product) => product.path.startsWith("/products/"));
