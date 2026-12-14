// Localized titles and summaries for pages with shared fallback metadata.
type Entry = [string, string];
const copy: Record<string, Record<string, Entry>> = {
  zh: {
    "/spc-flooring-oem-manufacturer": ["SPC 地板 OEM 生产与贴牌包装", "按目标市场确认地板结构、花色、锁扣、样板、彩箱条码和出货检验要求。"],
    "/spc-flooring-container-loading": ["SPC 地板装柜量与混装方案", "用每箱面积、托盘毛重和运输限重估算装柜量，核对墙板及配件的混装位置。"],
    "/spc-flooring-for-distributors": ["经销商 SPC 地板批发与补货", "对比 4、5、6 mm 地板选型，按花色与备货量索取样品、目录及批发报价。"],
    "/wall-panel-supplier-china": ["中国墙板供应与配件选型", "了解竹木纤维、WPC 格栅和 PVC 墙板，按墙面尺寸确认收边、接缝及混装方案。"],
  },
  es: {
    "/spc-flooring-oem-manufacturer": ["Fabricación de suelo SPC con marca propia", "Defina el acabado, la base y el sistema de unión. Revise muestras, códigos de barras y cajas antes de producir."],
    "/spc-flooring-container-loading": ["Carga de contenedores de suelo SPC", "Estime los metros por contenedor con el peso bruto, las cajas por palé y el espacio reservado para paneles y perfiles."],
    "/spc-flooring-for-distributors": ["Suelo SPC al por mayor para distribuidores", "Compare espesores, colores y cantidades por diseño para solicitar una colección de muestras y precios de reposición."],
    "/wall-panel-supplier-china": ["Proveedor de paneles de pared en China", "Compare paneles de WPC, PVC y fibra de bambú y madera. Consulte dimensiones, remates y opciones de envío conjunto."],
    "/spc-flooring/specs": ["Ficha técnica del suelo SPC", "Compare el espesor de la tabla, la capa de uso, las dimensiones y la base IXPE para su pedido de SPC."],
    "/blog": ["Guías de compra de suelo SPC para importadores", "Artículos en español sobre proveedores, control de lotes, costes de transporte y planificación de pedidos de suelo SPC."],
  },
  fr: {
    "/blog": ["Guides d’achat de sols SPC pour importateurs", "Préparez votre commande de sol SPC en comparant épaisseurs, poids des palettes, contrôles avant expédition et documents d’importation."],
    "/spc-flooring-oem-manufacturer": ["Fabrication de sols SPC sous marque privée", "Définissez la structure, les décors et les emballages de votre gamme avant la validation des échantillons."],
    "/spc-flooring-container-loading": ["Chargement de sols SPC en conteneur", "Estimez la quantité selon le poids brut des palettes, la surface par boîte et la place nécessaire aux accessoires."],
    "/spc-flooring-for-distributors": ["Sols SPC en gros pour distributeurs", "Comparez les épaisseurs, les décors et les quantités par référence pour préparer vos commandes et vos réassorts."],
    "/wall-panel-supplier-china": ["Fournisseur de panneaux muraux en Chine", "Consultez les dimensions, finitions et profils de raccordement pour les panneaux muraux en WPC, PVC et fibres de bois et de bambou."],
    "/spc-flooring/specs": ["Fiche technique des sols SPC", "Vérifiez le format, la couche d’usure, la sous-couche IXPE et le système de clipsage de chaque référence."],
    "/factory": ["Usine de sols SPC et contrôle qualité en Chine", "Découvrez les étapes de fabrication, de contrôle et de préparation des palettes chez ESHSIRE."],
    "/about": ["À propos du fabricant ESHSIRE", "Présentation de notre usine en Chine et des collections de sols et de panneaux destinées aux professionnels."],
    "/oem-service": ["Service OEM et emballage personnalisé", "Préparez vos étiquettes, cartons, échantillons et documents pour une collection commercialisée sous votre marque."],
    "/contact": ["Contacter ESHSIRE pour un devis", "Indiquez la gamme, la quantité et la destination pour demander un catalogue, des échantillons ou une offre."],
    "/faq": ["Questions fréquentes sur les commandes de sols SPC", "Retrouvez les réponses sur les quantités minimales, la personnalisation, les échantillons et les délais."],
    "/certifications": ["Rapports d’essais et qualité des revêtements", "Demandez les rapports disponibles pour la référence, la construction et l’usage prévus dans votre projet."],
    "/spc-flooring": ["Sols SPC clipsables pour les professionnels", "Comparez les décors bois et pierre, les finitions de surface et les structures des lames pour vos achats en gros."],
    "/wall-panels": ["Panneaux muraux décoratifs et profils de finition", "Choisissez des panneaux plats ou rainurés et les accessoires adaptés à vos murs intérieurs."],
    "/accessories": ["Plinthes et profilés de transition pour sols SPC", "Sélectionnez plinthes, seuils et profils selon la hauteur finie et le décor de votre sol."],
  },
  ar: {
    "/blog": ["أدلة شراء واستيراد أرضيات SPC", "قارن سماكة الألواح واحسب حمولة الحاوية وتعرف على خطوات فحص الأرضيات ووثائق الشحنة قبل الاستيراد."],
    "/spc-flooring-oem-manufacturer": ["تصنيع أرضيات SPC بعلامة تجارية خاصة", "حدّد تركيب اللوح واللون والتغليف والباركود واعتمد العينات قبل بدء الإنتاج."],
    "/spc-flooring-container-loading": ["تخطيط تحميل حاويات أرضيات SPC", "احسب مساحة الأرضيات في الحاوية وفق وزن المنصة وعدد الصناديق والمساحة المطلوبة للألواح والملحقات."],
    "/spc-flooring-for-distributors": ["أرضيات SPC بالجملة للموزعين", "قارن السماكات والألوان والكميات لكل تصميم واطلب عينات وأسعار التوريد للموزعين."],
    "/wall-panel-supplier-china": ["مورد ألواح الجدران من الصين", "راجع مقاسات ألواح الجدران وتشطيباتها وملحقات الزوايا وفواصل التركيب قبل طلب عرض السعر."],
    "/spc-flooring/specs": ["المواصفات الفنية لأرضيات SPC", "راجع سماكة اللوح وطبقة التآكل والبطانة ونظام التعشيق والمقاسات لكل طراز."],
    "/factory": ["مصنع أرضيات SPC ومراقبة الجودة في الصين", "تعرّف على مراحل الإنتاج والفحص والتغليف وتجهيز الشحنات في مصنع ESHSIRE."],
    "/about": ["عن شركة ESHSIRE للأرضيات وألواح الجدران", "تعرّف على مصنعنا في الصين ومجموعات الأرضيات وألواح الديكور المخصصة للتجار والمشاريع."],
    "/oem-service": ["خدمات العلامة الخاصة والتغليف المخصص", "جهّز العينات والملصقات وعبوات المنتج وفق متطلبات علامتك التجارية."],
    "/contact": ["تواصل مع ESHSIRE لطلب عرض سعر", "أرسل نوع المنتج والكمية المطلوبة ووجهة الشحن لطلب الكتالوج أو العينات أو الأسعار."],
    "/faq": ["الأسئلة الشائعة حول شراء أرضيات SPC", "إجابات عن الحد الأدنى للطلب وخيارات العلامة الخاصة والعينات ومواعيد التوريد."],
    "/certifications": ["تقارير الاختبار وضبط جودة المنتجات", "استفسر عن التقارير المتاحة للطراز المحدد ومدى مطابقتها لتركيب المنتج واستخدامه في مشروعك."],
    "/spc-flooring": ["أرضيات SPC بنظام التعشيق للبيع بالجملة", "قارن تصاميم الخشب والحجر وطبقات الحماية وخيارات البطانة لأرضيات المشاريع والتوزيع."],
    "/wall-panels": ["ألواح ديكور الجدران الداخلية وملحقاتها", "راجع الألواح المسطحة والمخددة وخيارات الألوان وشرائط التشطيب المناسبة لمشروعك."],
    "/accessories": ["وزرات وفواصل انتقال لأرضيات SPC", "اختر الوزرات وعتبات الأبواب وملحقات الانتقال حسب فرق الارتفاع ولون الأرضية."],
  },
};

export function localizedSearchCopy(locale: string, path: string) {
  return copy[locale]?.[path];
}
