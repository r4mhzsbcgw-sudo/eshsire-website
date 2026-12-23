"use client";

import Image from "next/image";
import { PageHero } from "@/components/ui/PageHero";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ImageGallery } from "@/components/ui/ImageGallery";
import { FadeIn } from "@/components/motion/FadeIn";
import { Button } from "@/components/ui/Button";
import { ContactCTA } from "@/components/home/ContactCTA";
import { WallPanelFaqSection } from "@/components/seo/WallPanelFaq";
import { RelatedLinks } from "@/components/ui/RelatedLinks";
import { useLocale } from "@/context/LocaleContext";
import { localizedPath } from "@/i18n/navigation";
import { wallPanelImages } from "@/lib/images";
import { wallPanelCards } from "@/i18n/wall-panel-cards";
import { EnglishWallPanelConversionSection } from "./EnglishConversionBlocks";
import { localizedRange } from "@/content/product-range";
import Link from "next/link";

const materialSections = ["spc-wall-panels", "wpc-panels", "pvc-ceiling", "bamboo-fiber", "carbon-crystal"];
const materialInterests = ["wall-panels", "wpc-wall-panels", "pvc-ceiling", "bamboo-wood-fiber-wall-panels", "carbon-crystal-wall-panels"];
const buyerNotes = {
  en:["Compare the joint on an assembled sample; confirm the face finish, panel dimensions and corner trims before ordering.", "Request a cross-section and a matching trim sample. Check slat spacing, the joint detail and the recommended fixing method.", "Send the ceiling layout and span. Confirm the panel’s effective cover width, support spacing and finishing profiles.", "Check the actual sample’s cross-section and surface. Confirm its thickness, format, joining method and compatible profiles together.", "Request the selected panel’s cross-section and finish sample. Confirm the substrate, joint detail and fixing method before scheduling work."],
  zh:["先拼接样板检查接缝，再确认饰面、板材尺寸和转角型材。","索取板材剖面及配套收边样品，核对格栅间距、接缝及固定方式。","提供吊顶排版和跨度，确认板材有效覆盖宽度、支撑间距与收边型材。","查看实物样品剖面及饰面，按选定型号确认厚度、规格、拼接方式和配套型材。","索取所选板材的剖面及饰面样品，排工前核对基层、拼接节点及固定方法。"],
  ru:[
    "Соберите пробный стык SPC-панели. До заказа согласуйте фактуру, толщину, формат, угловые профили и способ крепления по выбранной модели.",
    "Для WPC ориентиры: ширина 400 / 600 мм, длина 2440 / 2800 / 2900 / 3000 / 3050 мм, толщина 7 / 8 / 9 мм. Варианты стыка — ровный, с фаской, шип-паз или замковый профиль; подтвердите по артикулу.",
    "Для ПВХ потолка референсный формат — 250×2900×7 мм; доступны толщины 6 / 7 / 8 мм. Пришлите план потолка и длину пролёта, чтобы проверить полезную ширину и шаг опор.",
    "Для панелей из бамбуково-древесного волокна проверьте по модели ширину 400 / 600 мм, длину, толщину 7 / 8 / 9 мм и совместимость профилей. Влагостойкость и B1 подтверждаются по конкретному изделию и протоколу.",
    "Для Carbon Crystal запросите срез и образец отделки. Размеры, толщину, тип стыка, влагостойкость и класс B1 подтвердите по выбранному артикулу и документам."
  ],
  it:["Verificare il giunto su un campione assemblato; confermare finitura, dimensioni e profili angolari.", "Richiedere un campione della sezione e dei profili abbinati; verificare passo delle doghe, giunto e fissaggio.", "Inviare schema e luce del soffitto per verificare larghezza utile, interasse dei supporti e profili di finitura.", "Controllare sezione e superficie del campione; confermare spessore, formato, giunto e profili compatibili.", "Richiedere campioni della sezione e della finitura; verificare supporto, giunto e fissaggio prima della posa."],
  es:["Monte una junta de prueba; compruebe medidas y perfiles de esquina.","Para paredes de acento, compare el paso de las lamas, el perfil de remate y la fijación.","Para techos, mida la luz, el ancho útil y la separación entre apoyos según el modelo.","Compare el corte de la muestra, el grosor, el ancho útil y su unión con perfiles.","Revise el soporte, la fijación y la posibilidad de sustituir una pieza en una muestra montada."],
  fr:["Montez un joint témoin et vérifiez format, surface et profilés d’angle.","Pour un mur décoratif, comparez l’espacement des lames, la fixation et les finitions.","Pour un plafond, vérifiez portée, largeur utile et entraxe des supports selon le modèle.","Comparez sur échantillon la coupe, l’épaisseur, la largeur utile et les profilés compatibles.","Vérifiez le support, la fixation et la possibilité de remplacer un panneau sur un montage témoin."],
  ar:["جرّب وصلة نموذجية وتحقّق من المقاس والتشطيب وقطع الزوايا.","للجدار الزخرفي قارن تباعد الشرائح وطريقة تثبيتها وقطع التشطيب.","للسقف تحقق من طول البحر وعرض التغطية وتباعد الدعامات حسب الطراز.","افحص مقطع العينة وسماكتها وعرض تغطيتها وتوافقها مع قطع التشطيب.","افحص السطح وطريقة التثبيت وإمكانية استبدال اللوح على نموذج مركّب."],
};

export function WallPanelsContent() {
  const { locale, dict } = useLocale();
  const d = dict.wallPanels;
  // The PVC range is already represented by the third localized lead card.
  const range = localizedRange(locale);
  const products = [...wallPanelCards[locale], {name:range[3].label,desc:""}, {name:range[4].label,desc:""}];
  const notes = buyerNotes[locale as keyof typeof buyerNotes];
  const productImages = [
    "/images/products/wall-panels/cards/spc-wall-panels.png",
    "/images/products/wall-panels/cards/wpc-wall-panels.png",
    range[5].image,
  ];

  const galleryItems = wallPanelImages.gallery.map(({ src, alt }) => ({
    src,
    alt: alt[locale === "zh" || locale === "ru" ? locale : "en"],
  }));

  return (
    <>
      <PageHero title={dict.meta.headings.wallPanels} subtitle={d.heroSubtitle} image={wallPanelImages.hero} />
      <section className="section-padding">
        <div className="mx-auto max-w-7xl">
          <SectionHeader label={d.label} title={d.title} description={d.description} centered />
          <div className="mt-16 grid-desktop-3">
            {products.map((p, i) => (
              <FadeIn key={`${i}-${p.name}`} delay={i * 0.1}>
                <section id={materialSections[i]} data-wall-material={materialSections[i]} className="glass-card-hover h-full scroll-mt-28 overflow-hidden">
                  {productImages[i] && <div className="relative aspect-[4/3] bg-white">
                    <Image
                      src={productImages[i]}
                      alt={p.name}
                      title={p.name}
                      fill
                      className="object-contain"
                      sizes="(max-width: 767px) 100vw, 33vw"
                    />
                  </div>}
                  <div className="p-6">
                    <h3 className="text-lg font-bold">{p.name}</h3>
                    {p.desc && <p className="mt-2 text-sm text-industrial-light">{p.desc}</p>}
                    {notes?.[i] && <p className="mt-3 text-sm leading-relaxed text-industrial-light">{notes[i]}</p>}
                    <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold text-accent">
                      <Link href={localizedPath(locale, "/accessories")} className="hover:underline">{dict.nav.accessories}</Link>
                      <Link href={localizedPath(locale, "/oem-service")} className="hover:underline">OEM/ODM</Link>
                      <Link href={localizedPath(locale, `/contact?product=${materialInterests[i]}&from=wall-panels#quote-form`)} className="hover:underline">{dict.common.requestQuote}</Link>
                    </div>
                  </div>
                </section>
              </FadeIn>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Button href={localizedPath(locale, "/contact?product=wall-panels&from=wall-panels#quote-form")} variant="primary">
              {dict.common.getSamples}
            </Button>
          </div>
        </div>
      </section>

      <ImageGallery
        label={d.galleryLabel}
        title={d.galleryTitle}
        description={d.galleryDesc}
        images={galleryItems}
        columns={3}
        closeLabel={dict.gallery.close}
        expandHint={dict.gallery.expandHint}
      />
      <EnglishWallPanelConversionSection />

      <WallPanelFaqSection faq={dict.wallPanels.faq} />
      <RelatedLinks excludePath="/wall-panels" />
      <ContactCTA />
    </>
  );
}
