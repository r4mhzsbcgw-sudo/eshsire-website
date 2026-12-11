/** Certification and test records — only entries with verifiable files should set hasFile: true. */

export type CertificationRecord = {
  id: string;
  name: { en: string; zh: string; es: string };
  products: { en: string; zh: string; es: string };
  issuer: { en: string; zh: string; es: string };
  dateOrValidity: { en: string; zh: string; es: string };
  /** Public path to PDF or image; omit when no file on disk */
  filePath?: string;
  hasFile: boolean;
  scope: { en: string; zh: string; es: string };
};

export const CERTIFICATION_RECORDS: CertificationRecord[] = [
  {
    id: "factory-qc",
    name: {
      en: "In-house Quality Inspection",
      zh: "工厂质量检验",
      es: "Inspección de Calidad en Fábrica",
    },
    products: {
      en: "SPC Flooring, Wall Panels, Accessories",
      zh: "SPC 地板、墙板、配件",
      es: "Suelos SPC, Paneles Murales, Accesorios",
    },
    issuer: {
      en: "Eshsire Group QC Team",
      zh: "Eshsire Group 质检团队",
      es: "Equipo QC de Eshsire Group",
    },
    dateOrValidity: {
      en: "Ongoing — per production batch",
      zh: "持续执行 — 按生产批次",
      es: "Continuo — por lote de producción",
    },
    hasFile: false,
    scope: {
      en: "Surface, thickness, lock, packaging and pre-shipment checks documented with photos on request.",
      zh: "表面、厚度、锁扣、包装与发货前检查，可按需提供图片记录。",
      es: "Controles de superficie, grosor, click, embalaje y pre-embarque documentados con fotos bajo solicitud.",
    },
  },
  {
    id: "third-party-testing",
    name: {
      en: "Third-party Test Reports (on request)",
      zh: "第三方检测报告（按需索取）",
      es: "Informes de Prueba de Terceros (bajo solicitud)",
    },
    products: {
      en: "SPC Flooring",
      zh: "SPC 地板",
      es: "Suelos SPC",
    },
    issuer: {
      en: "Verify on the report for the selected model",
      zh: "查阅所选型号报告确认签发机构",
      es: "Confirme el emisor en el informe del modelo elegido",
    },
    dateOrValidity: {
      en: "Check the actual report when available",
      zh: "以可提供的实际报告为准",
      es: "Consulte el informe disponible",
    },
    hasFile: false,
    scope: {
      en: "Confirm the test method, model and destination requirements before using a report.",
      zh: "使用报告前确认测试方法、对应型号及目的市场要求。",
      es: "Confirme el método de prueba, el modelo y los requisitos de destino antes de usar un informe.",
    },
  },
];
