type Guide = {
  title: string; description: string; specs: string;
  installation: readonly [string,string,string,string];
  sections: readonly (readonly [string,string])[];
  faq: readonly (readonly [string,string])[];
};

export const lvtBuyingGuide = {
  en: {
    title:"LVT / LVP Vinyl Flooring | Wholesale Supply from China",
    description:"Compare dryback, self-adhesive, Loose Lay and click-lock LVT / LVP. Confirm the wear layer, finish, sample and OEM packing before ordering from ESHSIRE.",
    specs:"LVT technical specifications",
    installation:["Dryback planks have no factory-applied adhesive. Use the adhesive and preparation method specified for the model and substrate.","A release liner protects the applied adhesive until fitting. Check substrate porosity, preparation and intended traffic before specifying it.","Loose Lay is not a promise of adhesive-free installation. Check where perimeter restraint or tackifier is required.","Click profiles join mechanically. Follow the model’s requirements for flatness, perimeter gaps and any permitted underlay."],
    sections:[
      ["LVT flooring construction","A decorative film provides the visual pattern, while the clear wear layer protects the printed surface. The vinyl body is generally more flexible than a rigid SPC core; the backing and edge construction depend on the installation type."],
      ["Wood and stone designs","Review physical samples in the lighting of the project. Compare plank or tile format, texture, sheen and pattern repeat rather than selecting from a screen. Confirm wood and stone designs by model."],
      ["Residential and commercial applications","For apartments check door clearance, transitions and the existing subfloor. In hotels and offices, consider rolling loads, frequent cleaning and how damaged pieces would be replaced. Confirm suitability against the model’s instructions for that location."],
      ["Samples and pre-shipment quality checks","Approve a reference sample and request the written installation instructions. Before dispatch compare the agreed build, finish and dimensions with sampled pieces and check box labels and batch identifiers against the packing list."],
      ["Wholesale LVT, OEM and packaging","Send the installation method, destination, target area and number of designs. Confirm plank dimensions, pieces and coverage per carton, carton weight, pallet plan, the MOQ per design and any private-label artwork. Request separate sample and bulk-production schedules; the confirmed order governs delivery timing."],
    ],
    faq:[
      ["How does LVT differ from SPC flooring?","LVT generally has a more flexible vinyl body. SPC uses a rigid stone-plastic core. Compare the actual product build and subfloor requirements rather than treating both as interchangeable."],
      ["What is Dryback LVT flooring?","Dryback is a vinyl plank or tile that is fixed with separately applied adhesive. The model instructions govern adhesive choice, substrate preparation and installation."],
      ["How do 0.2 mm and 0.3 mm wear layers compare?","The 0.3 mm layer is nominally 0.1 mm thicker. That difference alone does not establish a traffic class, test result or warranty. Confirm the construction and suitability by model."],
      ["Is self-adhesive LVT suitable for commercial use?","Not automatically. Check the model instructions for substrate, foot and rolling traffic, cleaning and project documentation before specifying it."],
      ["Which thicknesses can I request?","Reference options are 1.5, 2, 2.5, 3, 4, 5 and 6 mm. Verify available combinations and tolerances for the selected construction."],
      ["Can colors and dimensions be customized?","Send a finish sample and target format. Feasibility depends on the model, tooling and quantity; confirm an approved sample before production."],
      ["What is the wholesale MOQ?","There is no universal MOQ. Request a quote with model, finish, quantity per design and packaging requirements."],
      ["Can LVT be supplied with OEM packaging?","Submit the carton design, label languages and barcode requirements. Availability, artwork, packing dimensions and order quantity are confirmed in the quotation."],
    ],
  },
  zh:{
    title:"LVT / LVP 塑胶地板厂家与批发供应 | ESHSIRE",
    description:"比较干背胶粘、自粘、自沉式和锁扣式 LVT 地板；按型号核对耐磨层、花色、施工条件、样品和 OEM 包装。",
    specs:"LVT 技术参数",
    installation:["干背胶粘板背面不预涂胶。按照所选型号和基层要求，确认胶黏剂、开放时间及基层处理工艺。","自粘款背面有胶层和离型膜。铺设前确认基层的平整度、吸收性与清洁度，并核对使用负荷。","自沉式不等于所有场景免胶。确认周边是否需固定，以及高通行区域是否需使用可移除胶。","锁扣款靠边缘机械咬合。按型号说明确认基层平整度、周边伸缩间隙，以及能否加铺底垫。"],
    sections:[
      ["LVT 地板结构","常见结构以装饰膜提供纹样，透明耐磨层保护印刷表面。与刚性 SPC 芯层相比，LVT 的乙烯基地板通常更柔韧；背层和板边结构则因安装方式而异。"],
      ["木纹、石纹及表面细节","在项目实际照明下对比样板，检查纹理、光泽、重复花纹及接缝效果。长条和方砖各有不同排版方式，具体木纹、石纹及规格按型号确认。"],
      ["住宅与商业应用","住宅应检查门底净空和不同地面的收边；酒店、办公室还要评估脚轮载荷、清洁频率与局部换板方案。是否适用以具体型号说明和项目要求为准。"],
      ["样品确认与出货质检","排产前保留签样，确认施工说明、饰面和参数；出货前按约定抽样核对板材尺寸、表面、包装标识与批次，并与装箱单逐项比对。"],
      ["批发供应、OEM 与包装","询价时列明安装方式、交货地、面积和花色数量。确认板材尺寸、每箱片数与面积、箱重、托盘、每个花色起订量和贴牌稿。样品与大货生产周期分别确认，具体交期以订单确认为准。"],
    ],
    faq:[
      ["LVT 和 SPC 有什么区别？","LVT 通常较柔韧，SPC 采用刚性石塑芯层。两者不可套用同一套基层和安装要求，应查阅对应型号说明。"],
      ["什么是干背胶粘式 LVT？","板背无预涂胶，施工时需另用适配胶黏剂。基层处理与胶黏剂由所选型号和施工条件决定。"],
      ["0.2 mm 和 0.3 mm 耐磨层有什么区别？","标称厚度相差 0.1 mm；不能仅凭这个差值判断商用等级、检测结论或质保。"],
      ["自粘式 LVT 能用于商业项目吗？","不能一概而论。先看型号说明，再核对人流、脚轮载荷、清洁条件和项目文件。"],
      ["可选哪些厚度？","参考选项为 1.5、2、2.5、3、4、5、6 mm。可供组合与公差按型号确认。"],
      ["能定制颜色、尺寸吗？","请提交参考花色和目标尺寸；可行性取决于型号、模具和数量，排产前需要确认样品。"],
      ["批发起订量是多少？","没有统一起订量。按型号、花色、单花色数量和包装要求分别询价。"],
      ["能做 OEM 包装吗？","请提供包装稿、标签语言和条码要求，包装尺寸、起订量及可行性以报价为准。"],
    ],
  },
  ru:{
    title:"Производитель LVT / LVP: поставки оптом из Китая | ESHSIRE",
    description:"Плитка и планки LVT / LVP оптом из Китая. Сравните клеевой, самоклеящийся, свободный и замковый монтаж; согласуйте образец, защитный слой и упаковку.",
    specs:"Технические параметры LVT",
    installation:["Для клеевой LVT нужен отдельно подобранный клей. Уточните подготовку основания и инструкцию по применению клея до укладки.","Клеевой слой защищён плёнкой. Проверьте ровность, чистоту и впитываемость основания, а также требования к нагрузке.","Свободная укладка не означает, что фиксация не нужна. По инструкции уточните крепление по краям и требования для зон интенсивного прохода.","Планки соединяются замковым профилем. Сверьте требования к основанию, зазорам по периметру и возможной подложке."],
    sections:[
      ["Конструкция виниловой плитки и планок","Рисунок задаёт декоративная плёнка, которую закрывает прозрачный защитный слой. Основа LVT обычно гибче жёсткой основы SPC; обратная сторона и кромка зависят от способа монтажа."],
      ["Декоры под дерево и камень","Оцените фактуру, блеск, повтор рисунка и стык при освещении объекта. Сначала согласуйте контрольный образец и раскладку; наличие рисунка и формат подтверждаются по артикулу."],
      ["Жилые и коммерческие помещения","В квартире проверьте высоту проходов и примыкания, в гостинице или офисе — нагрузку от колёс, график уборки и возможность замены отдельной планки. Пригодность подтверждайте по документации выбранной модели."],
      ["Образец и контроль перед отгрузкой","Утвердите образец и инструкцию до запуска. Проверьте размеры и поверхность по выборке, а этикетки и номера партий сверьте с упаковочным листом."],
      ["Оптовая поставка, OEM и упаковка","Укажите способ укладки, площадь, число декоров и место доставки. Уточните размер планки, количество и площадь в коробке, массу, паллеты, минимальную партию на декор и макет коробки. Сроки образцов и производства согласуются отдельно; окончательная дата определяется при подтверждении заказа."],
    ],
    faq:[
      ["Чем LVT отличается от SPC?","LVT обычно имеет более гибкую виниловую основу, SPC — жёсткую каменно-полимерную. Требования к основанию и способ монтажа проверяйте по модели."],
      ["Что такое клеевая LVT Dryback?","Это плитка или планки без нанесённого на заводе клеевого слоя. Клей и подготовку основания подбирают по инструкции."],
      ["Чем отличаются защитные слои 0,2 и 0,3 мм?","Номинальная разница составляет 0,1 мм. Она сама по себе не подтверждает класс нагрузки, результаты испытаний или гарантию."],
      ["Подходит ли самоклеящаяся LVT для коммерческих помещений?","Не во всех случаях. Сверьте допустимую нагрузку, основание, уборку и документацию конкретного артикула."],
      ["Какая толщина доступна?","Справочные варианты: 1,5, 2, 2,5, 3, 4, 5 и 6 мм. Допуски и сочетания параметров проверяем по модели."],
      ["Можно ли изменить цвет или размеры?","Пришлите образец декора и нужный формат. Возможность зависит от артикула, оснастки и объёма; перед выпуском согласуется образец."],
      ["Какова минимальная партия?","Единого значения нет. Для расчёта укажите артикул, объём на декор и требования к упаковке."],
      ["Возможна ли упаковка OEM?","Передайте макет, язык этикетки и требования к штрихкодам. Возможность, габариты и объём подтверждаются в предложении."],
    ],
  },
  es:{
    title:"Suelos vinílicos LVT / LVP al por mayor | ESHSIRE",
    description:"Compare LVT encolado, autoadhesivo, Loose Lay y clic. Confirme capa de uso, muestra, medidas y embalaje OEM por modelo.",
    specs:"Ficha técnica de LVT",
    installation:["Aplique el adhesivo indicado para el soporte y el modelo.","Retire la película protectora solo cuando la base esté lista; compruebe la carga prevista.","Consulte si el perímetro necesita fijación o adhesivo removible.","El perfil clic une las piezas; respete la planitud y la junta perimetral exigidas."],
    sections:[["Construcción del LVT","La película decorativa queda bajo una capa de uso transparente. El cuerpo vinílico suele ser más flexible que el núcleo rígido de SPC; el respaldo depende del modelo."],["Acabados madera y piedra","Verifique brillo, relieve y repetición del dibujo en una muestra física. Confirme los formatos por modelo."],["Viviendas, hoteles y oficinas","Compruebe desniveles y puertas en viviendas; en hoteles y oficinas, revise la frecuencia de limpieza, el tránsito y las cargas rodantes."],["Muestra y control de calidad","Apruebe una muestra de referencia; inspeccione medidas, aspecto y etiquetas de lote antes del embarque."],["Compra mayorista y embalaje OEM","Indique dimensiones, destino, cantidad por diseño y requisitos de etiqueta. Confirme el mínimo, cobertura por caja, peso y plazos de muestra y producción en la oferta."]],
    faq:[["¿Qué diferencia hay entre LVT y SPC?","SPC tiene un núcleo rígido; LVT suele ser más flexible. Consulte el procedimiento de instalación de cada modelo."],["¿Puede instalarse LVT autoadhesivo en un comercio?","Compruebe soporte, tráfico y limpieza en la ficha del modelo, sin presuponer su idoneidad."],["¿Hay un pedido mínimo único?","No. Depende del modelo, del diseño y del embalaje."]],
  },
  fr:{
    title:"Revêtements vinyles LVT / LVP en gros | ESHSIRE",
    description:"Comparez les versions à coller, autoadhésives, Loose Lay et à clipser. Validez couche d’usure, dimensions, échantillon et emballage OEM par modèle.",
    specs:"Données techniques du LVT",
    installation:["Pour le LVT à coller, choisissez l’adhésif et préparez le support selon la fiche du modèle.","Le revêtement autoadhésif possède un film protecteur à retirer à la pose. Vérifiez la propreté et la porosité du support.","Pour le Loose Lay, vérifiez si les bords ou zones de passage nécessitent un maintien.","Les profilés clipsés s’emboîtent. Respectez la planéité et le jeu périphérique prescrits."],
    sections:[["Construction du LVT","Un film décoratif se trouve sous la couche d’usure transparente. Le corps vinyle est généralement plus souple que le noyau rigide du SPC. Le dossier dépend de la pose."],["Aspects bois et pierre","Comparez teinte, brillance, relief et répétition sur un échantillon, sous l’éclairage du projet."],["Logements, hôtels et bureaux","Vérifiez les seuils et la hauteur sous porte en logement ; pour les locaux professionnels, évaluez le passage, les charges roulantes et l’entretien."],["Échantillon et qualité","Validez l’échantillon et la notice de pose avant production ; avant envoi, comparez mesures, finition et étiquettes de lot."],["Vente en gros et emballage OEM","Précisez format, destination, quantité par décor et marquage. Confirmez le minimum, le poids, la surface par carton et les délais de l’échantillon et du lot dans le devis."]],
    faq:[["Quelle différence entre LVT et SPC ?","Le SPC comporte un noyau rigide. Le LVT est généralement plus souple ; les exigences de pose se vérifient par modèle."],["Un LVT autoadhésif convient-il au commerce ?","Vérifiez les conditions de support, de passage et de nettoyage prévues par la documentation."],["Existe-t-il une quantité minimale unique ?","Non. Elle dépend du modèle, du décor et de l’emballage."]],
  },
  ar:{
    title:"أرضيات الفينيل LVT / LVP بالجملة | ESHSIRE",
    description:"قارن بين التركيب بالغراء وذاتي الالتصاق والتركيب الحر والتعشيق، وتحقق من طبقة التآكل والمقاس والعينة والتغليف حسب الطراز.",
    specs:"المواصفات الفنية لأرضيات LVT",
    installation:["في التركيب بالغراء، اختر اللاصق وجهّز السطح وفق تعليمات الطراز.","تُزال طبقة الحماية عن المادة اللاصقة أثناء التركيب. تحقق من نظافة السطح وامتصاصه والحمل المتوقع.","تحقق مما إذا كان التركيب الحر يتطلب تثبيت الحواف أو استخدام مادة تثبيت قابلة للإزالة.","في نظام التعشيق تتصل القطع ميكانيكيًا. التزم باستواء السطح والفراغ المحيطي المحدد."],
    sections:[["تركيب طبقات LVT","تغطي طبقة التآكل الشفافة الفيلم الزخرفي. عادةً تكون قاعدة الفينيل أكثر مرونة من قلب SPC الصلب، وتختلف الطبقة الخلفية وفق طريقة التركيب."],["مظهر الخشب والحجر","قارن اللون والملمس واللمعان وتكرار النقشة بعينة تحت إضاءة الموقع."],["المساكن والفنادق والمكاتب","افحص العتبات وخلوص الأبواب في المساكن، وحركة العربات وتكرار التنظيف في الفنادق والمكاتب."],["اعتماد العينة وفحص الشحنة","اعتمد عينة مرجعية وتعليمات التركيب قبل الإنتاج، وقارن المقاسات والتشطيب وملصقات الدفعة قبل الشحن."],["التوريد بالجملة وتغليف العلامة الخاصة","أرسل المقاس والوجهة والكمية لكل نقش ومتطلبات الملصق. راجع الحد الأدنى ووزن الصندوق ومساحة التغطية وموعد العينة والإنتاج في عرض السعر."]],
    faq:[["ما الفرق بين LVT وSPC؟","يحتوي SPC على قلب صلب، فيما تكون قاعدة LVT عادةً أكثر مرونة. راجع تعليمات كل طراز."],["هل يناسب النوع ذاتي الالتصاق الاستخدام التجاري؟","تحقق من السطح والحمل وطريقة التنظيف في مستندات الطراز؛ لا تفترض الملاءمة لجميع المشاريع."],["هل توجد كمية طلب دنيا موحدة؟","لا، فهي تعتمد على الطراز والنقشة والتغليف."]],
  },
} as const satisfies Record<string,Guide>;

export function getLvtBuyingGuide(locale: string): Guide | undefined {
  return (lvtBuyingGuide as Record<string,Guide|undefined>)[locale];
}
