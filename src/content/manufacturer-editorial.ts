import { factoryPageImages, spcFlooringImages, wallPanelImages } from "@/lib/images";

export const brandPhotos = {
  spc: spcFlooringImages.featured,
  spcTexture: spcFlooringImages.gallery[7],
  panels: wallPanelImages.hero,
  factory: factoryPageImages.hero,
  production: "/images/home/factory/01-production.jpg",
  inspection: "/images/home/quality/02.jpg",
  warehouse: "/images/about/gallery/03.jpg",
  packaging: "/images/about/gallery/05.jpg",
  loading: "/images/about/gallery/04.jpg",
} as const;

export const factoryStages = [
  {
    image: brandPhotos.production,
    title: ["Production equipment", "Производственное оборудование"],
    copy: ["Review the SPC production line and confirm the approved profile, decor and order specification before the run.", "Ознакомьтесь с линией SPC. Перед запуском партии согласуем профиль, декор и спецификацию заказа."],
  },
  {
    image: brandPhotos.inspection,
    title: ["Quality inspection", "Контроль качества"],
    copy: ["Agree on checkpoints for appearance, dimensions, edge profile and fit against the approved sample.", "Согласуем проверку внешнего вида, размеров, профиля кромки и стыковки по утверждённому образцу."],
  },
  {
    image: brandPhotos.warehouse,
    title: ["Warehouse staging", "Подготовка на складе"],
    copy: ["Review carton counts and pallet labels so the order can be checked by SKU and decor.", "Сверим количество коробок и маркировку паллет по артикулам и декорам."],
  },
  {
    image: brandPhotos.packaging,
    title: ["Export packaging", "Экспортная упаковка"],
    copy: ["Confirm carton artwork, protective packing and pallet details before dispatch.", "Подтвердим макет коробки, защитную упаковку и параметры паллет перед отправкой."],
  },
  {
    image: brandPhotos.loading,
    title: ["Container loading", "Загрузка контейнера"],
    copy: ["Plan the load from packed dimensions, gross weight and route limits. Ask for loading photos with your order.", "Планируем загрузку по габаритам упаковки, весу брутто и ограничениям маршрута. Запросите фото погрузки при заказе."],
  },
] as const;
