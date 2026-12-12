import type { Locale } from "@/i18n/locales";

// Order matches the procurement navigation and the material sections.
const names = {
  en:["SPC flooring","LVT / LVP flooring","WPC wall panels","Bamboo–wood fiber wall panels","Carbon crystal wall panels","PVC ceiling panels","Flooring and wall panel accessories"],
  zh:["SPC 地板","LVT / LVP 地板","WPC 墙板","竹木纤维墙板","碳晶墙板","PVC 吊顶板","地板与墙板配件"],
  ru:["Покрытия SPC","Покрытия LVT / LVP","Стеновые панели WPC","Стеновые панели из бамбукового и древесного волокна","Стеновые панели Carbon Crystal","Потолочные панели ПВХ","Аксессуары для пола и стен"],
  es:["Suelos SPC","Suelos LVT / LVP","Paneles murales WPC","Paneles de fibra de bambú y madera","Paneles de cristal de carbono","Paneles de techo de PVC","Accesorios para suelos y paredes"],
  it:["Pavimenti SPC","Pavimenti LVT / LVP","Pannelli murali WPC","Pannelli in fibra di bambù e legno","Pannelli murali Carbon Crystal","Pannelli per soffitti in PVC","Accessori per pavimenti e pareti"],
  de:["SPC-Böden","LVT-/LVP-Böden","WPC-Wandpaneele","Wandpaneele aus Bambus- und Holzfasern","Carbon-Crystal-Wandpaneele","PVC-Deckenpaneele","Zubehör für Böden und Wände"],
  fr:["Sols SPC","Sols LVT / LVP","Panneaux muraux WPC","Panneaux en fibres de bambou et de bois","Panneaux muraux Carbon Crystal","Panneaux de plafond en PVC","Accessoires pour sols et murs"],
  pt:["Pisos SPC","Pisos LVT / LVP","Painéis de parede WPC","Painéis de fibra de bambu e madeira","Painéis de parede Carbon Crystal","Painéis de teto em PVC","Acessórios para pisos e paredes"],
  ar:["أرضيات SPC","أرضيات LVT / LVP","ألواح جدارية WPC","ألواح من ألياف الخيزران والخشب","ألواح جدارية Carbon Crystal","ألواح سقف PVC","ملحقات الأرضيات والجدران"],
  tr:["SPC zemin kaplamaları","LVT / LVP zemin kaplamaları","WPC duvar panelleri","Bambu ve ahşap lifli duvar panelleri","Karbon kristal duvar panelleri","PVC tavan panelleri","Zemin ve duvar aksesuarları"],
  th:["พื้น SPC","พื้น LVT / LVP","แผ่นผนัง WPC","แผ่นผนังเส้นใยไผ่และไม้","แผ่นผนังคาร์บอนคริสตัล","แผ่นฝ้า PVC","อุปกรณ์เสริมพื้นและผนัง"],
  vi:["Sàn SPC","Sàn LVT / LVP","Tấm ốp tường WPC","Tấm ốp sợi tre và gỗ","Tấm ốp tường Carbon Crystal","Tấm trần PVC","Phụ kiện sàn và tường"],
  ja:["SPC床材","LVT / LVP床材","WPC壁パネル","竹木繊維壁パネル","カーボンクリスタル壁パネル","PVC天井パネル","床材・壁パネル用部材"],
  ko:["SPC 바닥재","LVT / LVP 바닥재","WPC 벽 패널","대나무·목재 섬유 벽 패널","카본 크리스털 벽 패널","PVC 천장 패널","바닥·벽 시공 부자재"],
  id:["Lantai SPC","Lantai LVT / LVP","Panel dinding WPC","Panel dinding serat bambu dan kayu","Panel dinding kristal karbon","Panel plafon PVC","Aksesori lantai dan dinding"],
  he:["ריצוף SPC","ריצוף LVT / LVP","לוחות קיר WPC","לוחות מסיבי במבוק ועץ","לוחות קיר Carbon Crystal","לוחות תקרה PVC","אביזרים לרצפה ולקיר"],
} as const satisfies Record<Locale, readonly string[]>;

export const productRange = [
  {key:"spc",path:"/spc-flooring", image:"/images/products/spc/featured.jpg"},
  {key:"lvt",path:"/lvt-flooring"},
  {key:"wpc",path:"/wall-panels#wpc-panels",image:"/images/products/wall-panels/cards/wpc-wall-panels.png"},
  {key:"bamboo",path:"/wall-panels#bamboo-fiber"},
  {key:"carbon",path:"/wall-panels#carbon-crystal"},
  {key:"pvc",path:"/wall-panels#pvc-ceiling",image:"/images/products/wall-panels/cards/pvc-ceiling-finishes.webp"},
  {key:"accessories",path:"/accessories",image:"/images/home/accessories/spc-accessories-grid.png"},
] as const;

export function localizedRange(locale:Locale) {
  return productRange.map((item,index)=>({...item, label:names[locale][index], image:"image" in item ? item.image : undefined}));
}
