import type { Dictionary } from "./dictionaries/en";
import { restoredHomeCopy } from "@/content/restored-home-copy";
import products from "./product-copy.json";
import buyer from "./buyer-copy.json";

export function localizeProducts(d: Dictionary, code: keyof typeof products) {
  const { titles, labels, specs, intro, items, process, cert } = products[code];
  const [spcFlooring, wallPanels, accessories, oemService, factory, about, certifications, spcSpecs] = titles;
  const [label, applicationsLabel, galleryTitle, galleryDesc, documents, workflow, commitments, stages, models, hint] = labels;
  const [plant, reorder, flooring, wall, trim, reports] = intro;
  const { sections: s, info } = buyer[code];
  const faq = (...entries: string[][]) => ({
    label: info[0], title: info[0], description: info[1], items: entries.map(([, , , q, a]) => ({ q, a }))
  });
  const gallery = { galleryLabel: models, galleryTitle, galleryDesc };
  d.meta = { ...d.meta, headings: { ...d.meta.headings, spcFlooring, wallPanels, accessories, oemService, factory, about, certifications, spcSpecs } };
  d.related = { spcFlooring, wallPanels, accessories, oemService, factory, certifications, contact: info[2] };
  const rows = Array.from({length: specs.length / 2}, (_, i) => ({label: specs[2*i], value: specs[2*i+1]}));
  d.spcSpecs = { ...d.spcSpecs, heroSubtitle: flooring, label, title: spcSpecs, description: hint, rows };
  const apps = restoredHomeCopy[code][2];
  d.spcFlooring = { ...d.spcFlooring, ...gallery, heroSubtitle: flooring, productLabel: label,
    productTitle: spcSpecs, productDesc: s.spc[1], specs: rows.slice(0,8).map(r => r.label + " — " + r.value),
    applicationsLabel, applicationsTitle: spcFlooring, applications: [1,2,3,4,6,0].map(i => apps[i]),
    faq: faq(s.spc,s.finish,s.dealer,s.load,s.brand,s.pack,s.route,s.check) };
  d.wallPanels = { ...d.wallPanels, ...gallery, heroSubtitle: wall, label, title: wallPanels,
    description: s.wall[1], faq: faq(s.wall,s.edge,s.pack,s.route,s.check) };
  d.accessories = { ...d.accessories, heroSubtitle: trim, label, title: accessories, description: s.edge[1],
    items: Array.from({length: items.length / 2}, (_, i) => ({title: items[2*i], desc: items[2*i+1]})),
    faq: faq(s.edge,s.pack,s.route) };
  if (code === "ar") {
    d.accessories.items.push(
      {title:"مواصفات طلب الملحقات بالجملة",desc:"أرسل رمز لون أرضية SPC أو LVT، وسماكة الأرضية بعد التركيب، وطول الوزرات بالمتر الطولي. حدّد عدد الزوايا الداخلية والخارجية وقطع النهايات لكل لون، وأرفق رسماً لقطاع الانتقال عند الأبواب."},
      {title:"مطابقة العينة والعبوة قبل الشحن",desc:"جرّب قطعة تشطيب مع لوح الأرضية الفعلي للتأكد من الارتفاع وشكل الوصلة. اطلب عينة مرجعية لكل لون، ثم راجع عدد القطع في الصندوق وطول العبوة وخطة حماية الأطراف عند الشحن مع الأرضيات."}
    );
    d.accessories.faq.items.push({q:"هل يمكن طلب الوزرات والقطاعات مع شحنة الأرضيات؟",a:"يمكن دراسة التحميل المشترك حسب طول العبوة ووزنها وطريقة تثبيتها. أرسل قائمة الكميات والوجهة لتأكيد خطة التعبئة قبل الطلب."});
  }
  d.oem = { ...d.oem, heroSubtitle: hint, servicesLabel: label, servicesTitle: oemService,
    services: [s.brand,s.spc,s.finish,s.pack,s.check,s.route].map(([title,desc]) => ({ title,desc })),
    processLabel: stages, processTitle: workflow, process, startProject: info[2] };
  d.factoryPage = { ...d.factoryPage, heroSubtitle: plant, capabilitiesLabel: stages, capabilitiesTitle: factory, capabilitiesDesc: reorder };
  const [productsLabel, issuerLabel, validityLabel, scopeLabel, requestDocs, noFileNote] = cert;
  d.certifications = { ...d.certifications, heroSubtitle: reports, label: documents, title: certifications,
    description: s.check[2], productsLabel, issuerLabel, validityLabel, scopeLabel, requestDocs, noFileNote };
  d.about = { ...d.about, heroSubtitle: hint, storyLabel: about, storyTitle: factory, storyDesc: plant, storyP2: reorder,
    missionLabel: commitments, missionTitle: workflow, mission: [s.check,s.dealer,s.route].map(([t,,body]) => ({t,d:body})),
    galleryLabel: about, galleryTitle: factory, galleryDesc: reports };
  d.companyIntro = { ...d.companyIntro, tagline: about, title: commitments, description: plant, description2: reorder };
}
