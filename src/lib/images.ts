/**
 * Site images — all paths resolved via src/content/media/media-library.ts
 * See public/images/README.md
 */
import { getMediaSrc, gallerySrcFromMediaIds } from "@/content/media";

export const USE_LOCAL_IMAGES = true;

function localPath(...parts: string[]) {
  return `/images/${parts.join("/")}`;
}

function galleryLocal(folder: string, count: number) {
  return Array.from({ length: count }, (_, i) =>
    localPath(folder, `${String(i + 1).padStart(2, "0")}.jpg`)
  );
}

/** Homepage hero carousel — media-library ids */
export const homeCarouselSlides = [
  {
    image: getMediaSrc("homepage-hero-02-production-qc"),
    fallback: "/images/home/carousel/homepage-hero-02-production-qc.png",
    altEn: "ESHSIRE advanced production and strict quality control",
    altZh: "ESHSIRE 先进生产与严格品质管控",
  },
  {
    image: getMediaSrc("homepage-hero-03-products"),
    fallback: "/images/home/carousel/homepage-hero-03-products.png",
    altEn: "ESHSIRE SPC flooring, integrated wall panels and PVC ceiling product range",
    altZh: "ESHSIRE SPC地板、集成墙板和PVC天花板产品范围",
  },
  {
    image: getMediaSrc("homepage-hero-04-global-service"),
    fallback: "/images/home/carousel/homepage-hero-04-global-service.png",
    altEn: "ESHSIRE flexible supply and global export service",
    altZh: "ESHSIRE 灵活供应与全球出口服务",
  },
] as const;

const FACTORY_STRENGTH_IDS = [
  "factory-production-line",
  "factory-quality-station",
  "factory-warehouse",
  "factory-container-loading",
  "factory-oem-packaging",
  "factory-export-docs",
] as const;

export const homeImages = {
  get hero() {
    return getMediaSrc("home-hero-factory");
  },
  get heroVideo() {
    return getMediaSrc("factory-hero-video");
  },
  get heroBanner() {
    return getMediaSrc("home-hero-banner");
  },
  get factoryExterior() {
    return getMediaSrc("homepage-hero-01-factory");
  },
  get spcFlooring() {
    return getMediaSrc("home-spc-category");
  },
  get wallPanels() {
    return getMediaSrc("home-wall-category");
  },
  get accessories() {
    return "/images/home/accessories/spc-accessories-grid.png";
  },
  get factoryVideoBg() {
    return getMediaSrc("factory-video-bg");
  },
  get factoryStrength() {
    return gallerySrcFromMediaIds([...FACTORY_STRENGTH_IDS]);
  },
};

/** @deprecated Use getCaseImage from @/content/projects/case-images */
export {
  projectImages,
  getProjectImageSet,
  getProjectThumbnail,
  getAllProjectImageSets,
} from "./project-images";

export const aboutImages = {
  get hero() {
    return getMediaSrc("about-hero");
  },
  get story() {
    return getMediaSrc("factory-production-line");
  },
  get gallery() {
    return gallerySrcFromMediaIds([
      "factory-production-line",
      "factory-quality-station",
      "factory-warehouse",
      "factory-container-loading",
      "factory-oem-packaging",
      "factory-export-docs",
    ]);
  },
};

export const spcFlooringImages = {
  get hero() {
    return localPath("products", "spc", "featured.jpg");
  },
  get featured() {
    return localPath("products", "spc", "featured.jpg");
  },
  get gallery() {
    return galleryLocal("products/spc/gallery", 8);
  },
  get applications() {
    return [
      localPath("blog", "7-mistakes", "05.jpg"),
      localPath("blog", "7-mistakes", "03.jpg"),
      localPath("blog", "7-mistakes", "01.jpg"),
      localPath("blog", "7-mistakes", "02.jpg"),
      localPath("blog", "7-mistakes", "06.jpg"),
      localPath("blog", "7-mistakes", "04.jpg"),
    ];
  },
};

export const factoryPageImages = {
  get hero() {
    return getMediaSrc("factory-production-line");
  },
};

export const factoryVideoSrc = "/videos/factory-production-excerpt.mp4";

type LvtImage = {
  src: `/images/products/lvt/${string}.webp`;
  alt: { en: string; zh: string; ru: string };
  kind: "product" | "application" | "diagram";
};

// Assets reviewed against the supplied ESHSIRE image archive. The peel-and-stick
// structure graphic is illustrative; the selected model's construction must be confirmed.
export const lvtFlooringImages: {
  hero: LvtImage;
  gallery: readonly LvtImage[];
} = {
  hero: {
    src: "/images/products/lvt/01-lvt-plank-flex-sample.webp",
    alt: {
      en: "Close-up of a flexible wood-look LVT flooring plank sample.",
      zh: "木纹 LVT 地板样品近景，展示板材的柔韧性。",
      ru: "Крупный план гибкого образца LVT-планки с текстурой дерева.",
    },
    kind: "product",
  },
  gallery: [
    {
      src: "/images/products/lvt/02-lvt-woodgrain-color-samples.webp",
      alt: {
        en: "LVT flooring wood-grain color samples in several natural tones.",
        zh: "多种自然色调的木纹 LVT 地板颜色样品。",
        ru: "Образцы LVT-покрытия с древесной текстурой в нескольких натуральных оттенках.",
      },
      kind: "product",
    },
    {
      src: "/images/products/lvt/03-lvt-installation-photo.webp",
      alt: {
        en: "Installer positioning an LVT flooring plank during installation.",
        zh: "安装人员正在铺设 LVT 地板。",
        ru: "Мастер укладывает планку LVT-покрытия.",
      },
      kind: "application",
    },
    {
      src: "/images/products/lvt/04-lvt-backing-flexibility-sample.webp",
      alt: {
        en: "Close-up of the flexible backing and underside of an LVT flooring sample.",
        zh: "LVT 地板样品背面及柔韧性细节。",
        ru: "Крупный план обратной стороны и гибкости образца LVT-покрытия.",
      },
      kind: "product",
    },
    {
      src: "/images/products/lvt/05-lvt-woodgrain-pattern-range.webp",
      alt: {
        en: "A range of wood-look LVT flooring patterns and sample colors.",
        zh: "多款木纹 LVT 地板花色与颜色样品。",
        ru: "Ассортимент декоров и оттенков LVT-покрытия под дерево.",
      },
      kind: "product",
    },
    {
      src: "/images/products/lvt/06-lvt-peel-stick-structure-reference.webp",
      alt: {
        en: "Illustrative reference showing the layers of a self-adhesive LVT flooring product.",
        zh: "自粘式 LVT 地板结构示意参考图。",
        ru: "Иллюстративная схема слоёв самоклеящегося LVT-покрытия.",
      },
      kind: "diagram",
    },
    {
      src: "/images/products/lvt/07-lvt-flooring-installation-scene.webp",
      alt: {
        en: "Wood-look LVT flooring being fitted in an interior space.",
        zh: "室内木纹 LVT 地板铺装场景。",
        ru: "Укладка LVT-покрытия под дерево в интерьере.",
      },
      kind: "application",
    },
  ],
};

export const oemImages = {
  get hero() {
    return getMediaSrc("factory-oem-packaging");
  },
};

export const contactImages = {
  get hero() {
    return getMediaSrc("home-spc-category");
  },
};

export const accessoriesImages = {
  get hero() {
    return getMediaSrc("home-accessories-category");
  },
};

type WallPanelSeriesImage = {
  src: string;
  alt: { en: string; zh: string; ru: string };
};

// These five photographs are one user-confirmed bamboo-wood-fiber / carbon-crystal
// wall-panel series. Keep them in one gallery; do not assign them to separate models.
const wallPanelSeriesGallery: readonly WallPanelSeriesImage[] = [
  {
    src: "/images/products/wall-panel-series/01-wall-panel-interior-light.webp",
    alt: {
      en: "Light-colored decorative wall panels shown in a finished interior.",
      zh: "浅色装饰墙板的室内应用效果。",
      ru: "Светлые декоративные стеновые панели в готовом интерьере.",
    },
  },
  {
    src: "/images/products/wall-panel-series/02-wall-panel-warm-wood-interior.webp",
    alt: {
      en: "Warm wood-look wall panels in an interior, with a matching sample board.",
      zh: "暖木纹墙板室内效果及配套样板展示。",
      ru: "Стеновые панели под тёплое дерево в интерьере и соответствующий образец.",
    },
  },
  {
    src: "/images/products/wall-panel-series/03-wall-panel-dark-wood-interior.webp",
    alt: {
      en: "Dark wood-look wall panels displayed in a styled interior.",
      zh: "深木纹墙板的室内装饰效果。",
      ru: "Стеновые панели под тёмное дерево в оформленном интерьере.",
    },
  },
  {
    src: "/images/products/wall-panel-series/04-wall-panel-board-stack.webp",
    alt: {
      en: "Stacked decorative wall-panel boards showing their edges and surface finish.",
      zh: "墙板板材堆叠展示，可见板材边缘及表面饰面。",
      ru: "Стопка декоративных стеновых панелей с видимыми кромками и отделкой поверхности.",
    },
  },
  {
    src: "/images/products/wall-panel-series/05-wall-panel-surface-colors.webp",
    alt: {
      en: "Close-up of wall-panel surface and color samples in light, neutral and dark finishes.",
      zh: "浅色、中性色及深色墙板表面与颜色样品近景。",
      ru: "Крупный план образцов поверхностей и цветов стеновых панелей: светлых, нейтральных и тёмных.",
    },
  },
];

export const wallPanelImages = {
  get hero() {
    return "/images/products/wall-panel-series/02-wall-panel-warm-wood-interior.webp";
  },
  get gallery() {
    return wallPanelSeriesGallery;
  },
};
