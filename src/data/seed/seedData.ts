import { BRAND_CONFIG } from '../../config/brand.config';
import type {
  ActivityEvent,
  Brand,
  Category,
  Product,
  Promotion,
  QuoteRequest,
  Store,
  StoreSettings,
} from '../../domain/types';

function addDays(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export interface DemoSeedBundle {
  store: Store;
  settings: StoreSettings;
  categories: Category[];
  brands: Brand[];
  products: Product[];
  promotions: Promotion[];
  quotes: QuoteRequest[];
  activities: ActivityEvent[];
}

export function createDemoSeed(anchorDate: Date = new Date()): DemoSeedBundle {
  const storeId = BRAND_CONFIG.demoStoreId;
  const nowIso = anchorDate.toISOString();

  const store: Store = {
    id: storeId,
    slug: BRAND_CONFIG.demoStoreSlug,
    name: BRAND_CONFIG.demoStoreName,
    isDemo: true,
    createdAt: addDays(anchorDate, -30),
  };

  const settings: StoreSettings = {
    storeId,
    displayName: BRAND_CONFIG.demoStoreName,
    tagline: BRAND_CONFIG.demoStoreTagline,
    whatsapp: undefined, // Vacío en demo para usar wa.me/?text=... sin escribir a un número real
    phone: '(011) 4000-0000 (ejemplo)',
    email: 'consultas@puntofirme-demo.example',
    address: 'Av. Rivadavia 4250 (ejemplo)',
    city: 'Ciudad Autónoma de Buenos Aires',
    province: 'Buenos Aires',
    directionsNote: 'A dos cuadras de la estación de subte. Zona comercial de referencia (datos ficticios).',
    mapEmbedUrl: undefined,
    hours: [
      { days: 'Lunes a Viernes', open: '08:30', close: '18:30' },
      { days: 'Sábados', open: '09:00', close: '13:30' },
      { days: 'Domingos y feriados', open: '', close: '', closed: true },
    ],
    social: {
      instagram: 'https://instagram.com/puntofirme.demo',
      facebook: 'https://facebook.com/puntofirme.demo',
    },
    shipping: {
      enabled: true,
      note: 'Envíos en el día en CABA y GBA según zona y volumen (condición demostrativa).',
    },
    pickup: {
      enabled: true,
      note: 'Retiro en mostrador sin cargo una vez confirmado el presupuesto (demostrativo).',
    },
    payment: {
      transferDiscountPercent: 20,
      installments: {
        count: 6,
        interestFree: true,
      },
    },
    showBrands: true,
  };

  const categories: Category[] = [
    {
      id: 'herramientas-manuales',
      storeId,
      name: 'Herramientas manuales',
      slug: 'herramientas-manuales',
      description: 'Martillos, destornilladores, alicates, llaves, serruchos, cintas métricas y niveles.',
      iconKey: 'Hammer',
      imageSrc: BRAND_CONFIG.images.handTools,
      parentId: null,
      sortOrder: 1,
      active: true,
    },
    {
      id: 'herramientas-electricas',
      storeId,
      name: 'Herramientas eléctricas',
      slug: 'herramientas-electricas',
      description: 'Taladros, atornilladores, amoladoras, rotomartillos, lijadoras, sierras y pistolas de calor.',
      iconKey: 'Drill',
      imageSrc: BRAND_CONFIG.images.powerDrill,
      parentId: null,
      sortOrder: 2,
      active: true,
    },
    {
      id: 'accesorios-herramientas',
      storeId,
      name: 'Accesorios para herramientas',
      slug: 'accesorios-herramientas',
      description: 'Mechas, discos de corte y desbaste, puntas, hojas de sierra, lijas y mandriles.',
      iconKey: 'Settings2',
      imageSrc: BRAND_CONFIG.images.angleGrinder,
      parentId: null,
      sortOrder: 3,
      active: true,
    },
    {
      id: 'tornilleria-fijaciones',
      storeId,
      name: 'Tornillería y fijaciones',
      slug: 'tornilleria-fijaciones',
      description: 'Tornillos, bulones, tuercas, arandelas, clavos, tarugos, anclajes y abrazaderas.',
      iconKey: 'Nut',
      imageSrc: BRAND_CONFIG.images.fastenersKit,
      parentId: null,
      sortOrder: 4,
      active: true,
    },
    {
      id: 'electricidad',
      storeId,
      name: 'Electricidad e iluminación',
      slug: 'electricidad',
      description: 'Cables normalizados, enchufes, tomacorrientes, interruptores, térmicas, disyuntores y LED.',
      iconKey: 'Zap',
      parentId: null,
      sortOrder: 5,
      active: true,
    },
    {
      id: 'plomeria',
      storeId,
      name: 'Plomería y sanitarios',
      slug: 'plomeria',
      description: 'Caños, codos, tees, uniones, flexibles, llaves de paso y cintas selladoras de teflón.',
      iconKey: 'Droplets',
      parentId: null,
      sortOrder: 6,
      active: true,
    },
    {
      id: 'pintureria',
      storeId,
      name: 'Pinturería y accesorios',
      slug: 'pintureria',
      description: 'Pinturas látex, esmaltes sintéticos, antióxidos, barnices, rodillos, pinceles y espátulas.',
      iconKey: 'PaintRoller',
      parentId: null,
      sortOrder: 7,
      active: true,
    },
    {
      id: 'adhesivos-selladores',
      storeId,
      name: 'Adhesivos y selladores',
      slug: 'adhesivos-selladores',
      description: 'Adhesivos epoxi, siliconas acéticas y neutras, selladores acrílicos, espumas y PVC.',
      iconKey: 'PaintBucket',
      parentId: null,
      sortOrder: 8,
      active: true,
    },
    {
      id: 'albanileria',
      storeId,
      name: 'Albañilería y construcción',
      slug: 'albanileria',
      description: 'Cucharas, llanas, fratachos, baldes de obra, palas, picos y carretillas reforzadas.',
      iconKey: 'BrickWall',
      parentId: null,
      sortOrder: 9,
      active: true,
    },
    {
      id: 'seguridad',
      storeId,
      name: 'Seguridad y protección personal',
      slug: 'seguridad',
      description: 'Guantes de trabajo, antiparras, protectores auditivos, máscaras, cascos y botines.',
      iconKey: 'HardHat',
      parentId: null,
      sortOrder: 10,
      active: true,
    },
    {
      id: 'jardineria',
      storeId,
      name: 'Jardinería y mantenimiento',
      slug: 'jardineria',
      description: 'Palas de jardín, rastrillos, tijeras de poda, mangueras reforzadas, conectores y hachas.',
      iconKey: 'Sprout',
      parentId: null,
      sortOrder: 11,
      active: true,
    },
    {
      id: 'cerrajeria-herrajes',
      storeId,
      name: 'Cerrajería y herrajes',
      slug: 'cerrajeria-herrajes',
      description: 'Candados de bronce y acero, cerraduras de embutir, bisagras, pasadores, manijas y cerrojos.',
      iconKey: 'KeyRound',
      parentId: null,
      sortOrder: 12,
      active: true,
    },
  ];

  const brands: Brand[] = [
    { id: 'bosch', storeId, name: 'Bosch', slug: 'bosch', specialty: 'Herramientas eléctricas y accesorios', description: 'Marca de referencia en línea profesional de perforación, corte y medición.', isReference: true },
    { id: 'makita', storeId, name: 'Makita', slug: 'makita', specialty: 'Herramientas eléctricas', description: 'Marca de referencia en herramientas inalámbricas y de alta exigencia.', isReference: true },
    { id: 'dewalt', storeId, name: 'DeWalt', slug: 'dewalt', specialty: 'Herramientas eléctricas', description: 'Marca de referencia para obra pesada y carpintería estructural.', isReference: true },
    { id: 'stanley', storeId, name: 'Stanley', slug: 'stanley', specialty: 'Herramientas manuales', description: 'Marca de referencia en medición, golpe y sujeción manual.', isReference: true },
    { id: 'ingco', storeId, name: 'INGCO', slug: 'ingco', specialty: 'Herramientas manuales, eléctricas y accesorios', description: 'Marca de referencia en sets combinados y equipamiento de taller.', isReference: true },
    { id: 'black-decker', storeId, name: 'Black+Decker', slug: 'black-decker', specialty: 'Herramientas eléctricas y domésticas', description: 'Marca de referencia para mantenimiento del hogar y bricolaje.', isReference: true },
    { id: 'total-tools', storeId, name: 'Total Tools', slug: 'total-tools', specialty: 'Herramientas', description: 'Marca de referencia en herramientas de taller, obra y jardinería.', isReference: true },
    { id: 'einhell', storeId, name: 'Einhell', slug: 'einhell', specialty: 'Herramientas eléctricas', description: 'Marca de referencia en plataformas a batería y mantenimiento.', isReference: true },
    { id: 'bahco', storeId, name: 'Bahco', slug: 'bahco', specialty: 'Herramientas manuales', description: 'Marca de referencia en llaves, sierras y herramientas de mano.', isReference: true },
    { id: 'bremen', storeId, name: 'Bremen', slug: 'bremen', specialty: 'Herramientas y accesorios', description: 'Marca de referencia en mecánica, bocallaves y herrajes.', isReference: true },
    { id: 'schneider', storeId, name: 'Schneider Electric', slug: 'schneider-electric', specialty: 'Electricidad', description: 'Marca de referencia en protecciones térmicas, disyuntores y tableros.', isReference: true },
    { id: 'sica', storeId, name: 'Sica', slug: 'sica', specialty: 'Electricidad', description: 'Marca de referencia en llaves de luz, módulos e iluminación LED.', isReference: true },
    { id: 'sika', storeId, name: 'Sika', slug: 'sika', specialty: 'Adhesivos y selladores', description: 'Marca de referencia en impermeabilización, sellado y anclajes químicos.', isReference: true },
    { id: 'fischer', storeId, name: 'Fischer', slug: 'fischer', specialty: 'Fijaciones y anclajes', description: 'Marca de referencia en tarugos, fijaciones técnicas y espumas.', isReference: true },
    { id: 'wurth', storeId, name: 'Würth', slug: 'wurth', specialty: 'Fijaciones y consumibles', description: 'Marca de referencia en tornillería, abrasivos y protección personal.', isReference: true },
  ];

  interface RawProductSeed {
    id: string;
    cat: string;
    brand: string;
    name: string;
    model: string;
    sku: string;
    desc: string;
    specs: Record<string, string>;
    price?: number;
    avail: 'available' | 'consult' | 'out_of_stock';
    stock: number;
    lowThreshold?: number;
    featured?: boolean;
    photo?: string;
    visual: string;
  }

  const rawProducts: RawProductSeed[] = [
    // 1. Herramientas manuales (6)
    {
      id: 'pf-hm-01', cat: 'herramientas-manuales', brand: 'stanley',
      name: 'Martillo galponero acero forjado 20 oz', model: 'PF-MG-560', sku: 'PF-HM-001',
      desc: 'Cabeza de acero al carbono templado con mango ergonómico antivibración para trabajos de carpintería y obra.',
      specs: { Peso: '20 oz (567 g)', Largo: '340 mm', Material: 'Acero forjado / Fibra de vidrio', Uso: 'Carpintería y obra' },
      price: 28900, avail: 'available', stock: 18, featured: true, photo: BRAND_CONFIG.images.handTools, visual: 'hammer',
    },
    {
      id: 'pf-hm-02', cat: 'herramientas-manuales', brand: 'bahco',
      name: 'Set de destornilladores aislados 6 piezas', model: 'PF-DA-600', sku: 'PF-HM-002',
      desc: 'Juego de destornilladores planos y Phillips con punta imantada y aislación dieléctrica hasta 1000 V.',
      specs: { Piezas: '6 unidades', Aislación: '1000 V IEC 60900', Puntas: 'PH1, PH2, 3.5, 4.0, 5.5, 6.5 mm', Acero: 'Cromo Vanadio' },
      price: 42500, avail: 'available', stock: 12, featured: true, visual: 'screwdriver',
    },
    {
      id: 'pf-hm-03', cat: 'herramientas-manuales', brand: 'bremen',
      name: 'Alicate universal combinado 8 pulgadas', model: 'PF-AU-200', sku: 'PF-HM-003',
      desc: 'Mordaza dentada de alta adherencia y filo templado por inducción para corte de alambre y cable.',
      specs: { Largo: '200 mm (8")', Material: 'Acero Cr-V', Mango: 'Bicomponente antideslizante', Capacidad_corte: '2.0 mm acero duro' },
      price: 21400, avail: 'available', stock: 24, visual: 'pliers',
    },
    {
      id: 'pf-hm-04', cat: 'herramientas-manuales', brand: 'bremen',
      name: 'Juego de llaves combinadas 8 a 19 mm (12 pzas)', model: 'PF-LC-12M', sku: 'PF-HM-004',
      desc: 'Llaves boca y estriada acodada a 15° con acabado satinado anticorrosión y estuche organizador enrollable.',
      specs: { Medidas: '8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19 mm', Piezas: '12 llaves', Acabado: 'Cromo mate', Norma: 'DIN 3113' },
      price: 68200, avail: 'available', stock: 4, lowThreshold: 5, visual: 'wrench',
    },
    {
      id: 'pf-hm-05', cat: 'herramientas-manuales', brand: 'stanley',
      name: 'Cinta métrica profesional 8 m × 25 mm', model: 'PF-CM-825', sku: 'PF-HM-005',
      desc: 'Hoja ancha con recubrimiento resistente al desgaste, traba firme y gancho magnético de doble remache.',
      specs: { Longitud: '8 metros', Ancho_hoja: '25 mm', Escala: 'Milímetros / Pulgadas', Carcasa: 'ABS alto impacto' },
      price: 17900, avail: 'available', stock: 30, visual: 'measure',
    },
    {
      id: 'pf-hm-06', cat: 'herramientas-manuales', brand: 'bahco',
      name: 'Serrucho carpintero corte fino 20 pulgadas', model: 'PF-SC-500', sku: 'PF-HM-006',
      desc: 'Hoja de acero templado con dentado universal de tres filos para cortes limpios en maderas blandas y placas.',
      specs: { Largo_hoja: '500 mm (20")', Dientes_por_pulgada: '9 TPI', Espesor: '0.9 mm', Mango: 'Atornillado ergonómico' },
      avail: 'consult', stock: 3, lowThreshold: 4, visual: 'saw', // Sin precio (Consultar)
    },

    // 2. Herramientas eléctricas (6)
    {
      id: 'pf-he-01', cat: 'herramientas-electricas', brand: 'bosch',
      name: 'Taladro percutor inalámbrico brushless 20V', model: 'PF-TP-20BL', sku: 'PF-HE-001',
      desc: 'Motor sin escobillas de alto torque, mandril metálico autoajustable de 13 mm, 2 velocidades y luz LED integrada.',
      specs: { Voltaje: '20 V', Mandril: '13 mm metálico', Torque_máx: '60 Nm', Velocidad: '0–550 / 0–2000 rpm', Incluye: '2 baterías 2.0 Ah + cargador' },
      price: 289000, avail: 'available', stock: 9, featured: true, photo: BRAND_CONFIG.images.powerDrill, visual: 'drill',
    },
    {
      id: 'pf-he-02', cat: 'herramientas-electricas', brand: 'makita',
      name: 'Amoladora angular 115 mm 900 W', model: 'PF-AM-900', sku: 'PF-HE-002',
      desc: 'Amoladora compacta con carcasa de engranajes metálica, protección contra rearranque y empuñadura lateral antivibración.',
      specs: { Potencia: '900 W', Disco: '115 mm (4 1/2")', Velocidad: '11.000 rpm', Rosca_eje: 'M14', Peso: '2.1 kg' },
      price: 154000, avail: 'available', stock: 14, featured: true, photo: BRAND_CONFIG.images.angleGrinder, visual: 'grinder',
    },
    {
      id: 'pf-he-03', cat: 'herramientas-electricas', brand: 'dewalt',
      name: 'Rotomartillo SDS Plus 800 W 2.8 J', model: 'PF-RM-800', sku: 'PF-HE-003',
      desc: 'Tres modos de operación: perforación, percusión y cincelado liviano con embrague de seguridad mecánico.',
      specs: { Potencia: '800 W', Energía_impacto: '2.8 Joules', Encastre: 'SDS Plus', Capacidad_hormigón: '26 mm', Peso: '2.9 kg' },
      price: 315000, avail: 'available', stock: 6, featured: true, visual: 'rotary',
    },
    {
      id: 'pf-he-04', cat: 'herramientas-electricas', brand: 'einhell',
      name: 'Atornillador de impacto hexagonal 18V', model: 'PF-AI-180', sku: 'PF-HE-004',
      desc: 'Diseñado para fijaciones largas en madera y perfiles metálicos sin esfuerzo en la muñeca.',
      specs: { Voltaje: '18 V', Encastre: '1/4" hexagonal', Torque_máx: '180 Nm', Impactos: '0–3200 ipm' },
      price: 198500, avail: 'available', stock: 7, visual: 'drill',
    },
    {
      id: 'pf-he-05', cat: 'herramientas-electricas', brand: 'black-decker',
      name: 'Lijadora roto-orbital 300 W 125 mm', model: 'PF-LR-300', sku: 'PF-HE-005',
      desc: 'Base con sistema de fijación rápida, bolsa recolectora de polvo y control de velocidad variable en 6 niveles.',
      specs: { Potencia: '300 W', Plato: '125 mm', Órbitas: '7.000–13.000 opm', Recolección: 'Bolsa filtrante integrada' },
      price: 96400, avail: 'available', stock: 3, lowThreshold: 5, visual: 'sander',
    },
    {
      id: 'pf-he-06', cat: 'herramientas-electricas', brand: 'total-tools',
      name: 'Pistola de calor industrial 2000 W', model: 'PF-PC-2000', sku: 'PF-HE-006',
      desc: 'Dos etapas de temperatura y caudal para termocontraíbles, decapado de pintura y moldeo de PVC.',
      specs: { Potencia: '2000 W', Temperatura: '350 °C / 550 °C', Caudal_aire: '300 / 500 L/min', Boquillas: 'Incluye 4 accesorios' },
      avail: 'consult', stock: 5, visual: 'heatgun', // Sin precio
    },

    // 3. Accesorios para herramientas (6)
    {
      id: 'pf-ac-01', cat: 'accesorios-herramientas', brand: 'bosch',
      name: 'Set de mechas acero rápido HSS 1 a 10 mm (19 pzas)', model: 'PF-MH-19', sku: 'PF-AC-001',
      desc: 'Mechas rectificadas con punta autocentrante 135° para perforación precisa en aceros aleados y hierro.',
      specs: { Rango: '1.0 a 10.0 mm (pasos 0.5 mm)', Cantidad: '19 unidades', Material: 'HSS-G DIN 338', Estuche: 'Metálico indexado' },
      price: 38900, avail: 'available', stock: 22, photo: BRAND_CONFIG.images.fastenersKit, visual: 'bit',
    },
    {
      id: 'pf-ac-02', cat: 'accesorios-herramientas', brand: 'wurth',
      name: 'Pack x10 discos de corte fino acero inox 115 × 1.0 mm', model: 'PF-DC-115', sku: 'PF-AC-002',
      desc: 'Corte rápido y limpio sin rebabas térmicas en acero inoxidable, caños estructurales y chapa.',
      specs: { Diámetro: '115 mm', Espesor: '1.0 mm', Centro: '22.23 mm', Presentación: 'Pack x10 unidades' },
      price: 16500, avail: 'available', stock: 45, visual: 'disc',
    },
    {
      id: 'pf-ac-03', cat: 'accesorios-herramientas', brand: 'makita',
      name: 'Disco diamantado segmentado hormigón 115 mm', model: 'PF-DD-115', sku: 'PF-AC-003',
      desc: 'Corona segmentada soldada por láser para corte en seco de hormigón, ladrillo y mampostería.',
      specs: { Diámetro: '115 mm', Eje: '22.23 mm (buje 20 mm)', Altura_segmento: '10 mm', Aplicación: 'Corte seco hormigón' },
      price: 24200, avail: 'available', stock: 16, visual: 'disc',
    },
    {
      id: 'pf-ac-04', cat: 'accesorios-herramientas', brand: 'dewalt',
      name: 'Set de puntas de impacto magnetizadas 32 piezas', model: 'PF-PI-32', sku: 'PF-AC-004',
      desc: 'Puntas torsionadas para atornilladores de impacto con adaptador rápido magnético y caja rígida.',
      specs: { Piezas: '32 unidades', Encastre: '1/4" Hex', Tipos: 'PH, PZ, Torx, Planas', Acero: 'S2 tratado térmicamente' },
      price: 34800, avail: 'available', stock: 14, visual: 'bit',
    },
    {
      id: 'pf-ac-05', cat: 'accesorios-herramientas', brand: 'bosch',
      name: 'Kit x5 hojas de sierra caladora madera y metal', model: 'PF-HC-05', sku: 'PF-AC-005',
      desc: 'Encastre tipo T universal compatible con la mayoría de caladoras del mercado para cortes curvos y rectos.',
      specs: { Encastre: 'Vástago T', Cantidad: '5 hojas surtidas', Materiales: 'Madera blanda, terciado, chapa' },
      price: 13900, avail: 'available', stock: 28, visual: 'blade',
    },
    {
      id: 'pf-ac-06', cat: 'accesorios-herramientas', brand: 'ingco',
      name: 'Set x10 discos de lija velcro 125 mm grano mixto', model: 'PF-LV-125', sku: 'PF-AC-006',
      desc: 'Óxido de aluminio sobre respaldo velcro de 8 perforaciones para extracción eficiente de polvo.',
      specs: { Diámetro: '125 mm', Perforaciones: '8 agujeros', Granos: '80, 120, 180, 240', Cantidad: '10 unidades' },
      price: 8900, avail: 'out_of_stock', stock: 0, visual: 'sandpaper',
    },

    // 4. Tornillería y fijaciones (6)
    {
      id: 'pf-tf-01', cat: 'tornilleria-fijaciones', brand: 'fischer',
      name: 'Caja x100 tarugos universales 8 mm con tornillo', model: 'PF-TU-08', sku: 'PF-TF-001',
      desc: 'Fijación de expansión en cuatro direcciones para ladrillo hueco, macizo y hormigón.',
      specs: { Diámetro_mecha: '8 mm', Largo_tarugo: '40 mm', Tornillo: '5.0 × 50 mm zincado', Cantidad: '100 conjuntos' },
      price: 14800, avail: 'available', stock: 32, photo: BRAND_CONFIG.images.fastenersKit, visual: 'anchor',
    },
    {
      id: 'pf-tf-02', cat: 'tornilleria-fijaciones', brand: 'wurth',
      name: 'Caja x200 tornillos autoperforantes punta aguja T1', model: 'PF-TA-T1', sku: 'PF-TF-002',
      desc: 'Tornillos fosfatados cabeza trompeta para fijación de placas de yeso y perfilería liviana.',
      specs: { Medida: '6 × 1" (3.5 × 25 mm)', Terminación: 'Fosfatado negro', Cabeza: 'Trompeta PH2', Cantidad: '200 unidades' },
      price: 9200, avail: 'available', stock: 40, visual: 'screw',
    },
    {
      id: 'pf-tf-03', cat: 'tornilleria-fijaciones', brand: 'fischer',
      name: 'Pack x10 anclajes metálicos camisa M10 × 80 mm', model: 'PF-AM-1080', sku: 'PF-TF-003',
      desc: 'Pernos de expansión mecánica para cargas medias y altas en hormigón macizo y piedra.',
      specs: { Rosca: 'M10', Largo: '80 mm', Broca_requerida: '12 mm', Material: 'Acero zincado' },
      price: 18400, avail: 'available', stock: 15, visual: 'bolt',
    },
    {
      id: 'pf-tf-04', cat: 'tornilleria-fijaciones', brand: 'wurth',
      name: 'Surtido x150 bulones hexagonales con tuerca y arandela', model: 'PF-BH-150', sku: 'PF-TF-004',
      desc: 'Maletín organizador con bulonería métrica M6, M8 y M10 grado 8.8 zincada.',
      specs: { Medidas: 'M6, M8, M10', Calidad: 'Acero 8.8', Terminación: 'Zincado blanco', Piezas: '150 piezas totales' },
      price: 36500, avail: 'available', stock: 8, visual: 'bolt',
    },
    {
      id: 'pf-tf-05', cat: 'tornilleria-fijaciones', brand: 'bremen',
      name: 'Pack x20 abrazaderas sin fin acero inox 16–27 mm', model: 'PF-AS-1627', sku: 'PF-TF-005',
      desc: 'Banda estampada con tornillo hexagonal para mangueras de agua, gas y aire comprimido.',
      specs: { Rango_ajuste: '16 a 27 mm', Ancho_banda: '9 mm', Material: 'Acero inoxidable AISI 304', Cantidad: '20 unidades' },
      price: 11200, avail: 'available', stock: 26, visual: 'clamp',
    },
    {
      id: 'pf-tf-06', cat: 'tornilleria-fijaciones', brand: 'fischer',
      name: 'Caja x500 tornillos tirafondo madera 5 × 60 mm', model: 'PF-TM-560', sku: 'PF-TF-006',
      desc: 'Rosca parcial con fresado lateral para ensamblado rápido en madera maciza y decks.',
      specs: { Medida: '5.0 × 60 mm', Encastre: 'Torx TX25', Terminación: 'Bicromatizado', Cantidad: '500 unidades' },
      avail: 'consult', stock: 4, lowThreshold: 5, visual: 'screw', // Sin precio
    },

    // 5. Electricidad e iluminación (6)
    {
      id: 'pf-el-01', cat: 'electricidad', brand: 'schneider',
      name: 'Interruptor termomagnético bipolar 2×25 A curva C', model: 'PF-IT-225', sku: 'PF-EL-001',
      desc: 'Protección contra sobrecarga y cortocircuito para circuitos de tomas generales en riel DIN.',
      specs: { Polos: '2P (Bipolar)', Corriente: '25 A', Curva: 'C', Poder_corte: '4.5 kA', Montaje: 'Riel DIN 35 mm' },
      price: 19800, avail: 'available', stock: 21, featured: true, visual: 'breaker',
    },
    {
      id: 'pf-el-02', cat: 'electricidad', brand: 'schneider',
      name: 'Interruptor diferencial disyuntor 2×40 A 30 mA', model: 'PF-ID-240', sku: 'PF-EL-002',
      desc: 'Protección instantánea contra corrientes de falla a tierra para tableros residenciales y talleres.',
      specs: { Polos: '2P', Corriente_nominal: '40 A', Sensibilidad: '30 mA Clase AC', Tensión: '230 V~' },
      price: 54900, avail: 'available', stock: 11, visual: 'breaker',
    },
    {
      id: 'pf-el-03', cat: 'electricidad', brand: 'sica',
      name: 'Rollo cable unipolar normalizado 2.5 mm² × 100 m', model: 'PF-CU-250', sku: 'PF-EL-003',
      desc: 'Conductor de cobre electrolítico flexible con aislación de PVC ignífugo según norma IRAM.',
      specs: { Sección: '2.5 mm²', Longitud: '100 metros', Tensión_servicio: '450 / 750 V', Norma: 'IRAM NM 247-3' },
      price: 84500, avail: 'available', stock: 9, visual: 'cable',
    },
    {
      id: 'pf-el-04', cat: 'electricidad', brand: 'sica',
      name: 'Módulo tomacorriente doble 10 A con bastidor completo', model: 'PF-TD-10A', sku: 'PF-EL-004',
      desc: 'Conjunto armado con tapa satinada, bastidor reforzado y módulos con descarga a tierra.',
      specs: { Corriente: '2 × 10 A', Norma_toma: 'IRAM 2071 (3 patas planas)', Color: 'Blanco mate', Caja: 'Rectangular estándar' },
      price: 7800, avail: 'available', stock: 38, visual: 'outlet',
    },
    {
      id: 'pf-el-05', cat: 'electricidad', brand: 'sica',
      name: 'Reflector LED exterior 50 W luz fría IP65', model: 'PF-RL-50W', sku: 'PF-EL-005',
      desc: 'Cuerpo de aluminio inyectado con vidrio templado apto para intemperie, patios y frentes de obra.',
      specs: { Potencia: '50 W', Flujo_lumínico: '4.500 lm', Temperatura: '6500 K (Luz fría)', Protección: 'IP65' },
      price: 22900, avail: 'available', stock: 15, visual: 'lamp',
    },
    {
      id: 'pf-el-06', cat: 'electricidad', brand: 'schneider',
      name: 'Tablero embutir 12 módulos DIN puerta fumé', model: 'PF-TE-12M', sku: 'PF-EL-006',
      desc: 'Gabinete termoplástico autoextinguible con riel DIN galvanizado y borneras de tierra incluidas.',
      specs: { Capacidad: '12 módulos DIN', Instalación: 'Embutir', Grado_IP: 'IP40', Puerta: 'Fumé rebatible' },
      avail: 'consult', stock: 2, lowThreshold: 4, visual: 'breaker', // Sin precio & stock bajo
    },

    // 6. Plomería y sanitarios (6)
    {
      id: 'pf-pl-01', cat: 'plomeria', brand: 'bremen',
      name: 'Llave de paso esférica bronce 3/4" manija mariposa', model: 'PF-LP-075', sku: 'PF-PL-001',
      desc: 'Cuerpo forjado en latón cromado con paso total y sellos de PTFE para agua fría y caliente.',
      specs: { Rosca: 'Hembra-Hembra 3/4" BSP', Material: 'Latón cromado', Presión_máx: 'PN25', Cierre: 'Cuarto de vuelta' },
      price: 15600, avail: 'available', stock: 24, visual: 'valve',
    },
    {
      id: 'pf-pl-02', cat: 'plomeria', brand: 'total-tools',
      name: 'Pack x10 codos termofusión 20 mm 90°', model: 'PF-CT-2090', sku: 'PF-PL-002',
      desc: 'Accesorios de polipropileno copolímero random para instalaciones sanitarias por termofusión.',
      specs: { Diámetro: '20 mm (1/2")', Ángulo: '90°', Material: 'PP-R Tipo 3', Cantidad: '10 unidades' },
      price: 8400, avail: 'available', stock: 42, visual: 'elbow',
    },
    {
      id: 'pf-pl-03', cat: 'plomeria', brand: 'total-tools',
      name: 'Flexible mallado acero inoxidable 1/2" × 40 cm', model: 'PF-FM-40', sku: 'PF-PL-003',
      desc: 'Manguera interior atóxica trenzada en acero inoxidable con tuercas de bronce y guarniciones.',
      specs: { Longitud: '40 cm', Conexión: '1/2" H × 1/2" H', Malla: 'Acero inoxidable', Uso: 'Grifería y depósitos' },
      price: 6900, avail: 'available', stock: 34, visual: 'pipe',
    },
    {
      id: 'pf-pl-04', cat: 'plomeria', brand: 'wurth',
      name: 'Pack x5 cintas de teflón alta densidad 19 mm × 15 m', model: 'PF-TF-1915', sku: 'PF-PL-004',
      desc: 'Sellador PTFE de alta densidad para uniones roscadas de agua, aire y calefacción.',
      specs: { Ancho: '19 mm', Longitud: '15 metros', Espesor: '0.10 mm', Cantidad: '5 rollos' },
      price: 7500, avail: 'available', stock: 50, visual: 'teflon',
    },
    {
      id: 'pf-pl-05', cat: 'plomeria', brand: 'bremen',
      name: 'Tira caño termofusión 25 mm PN20 × 4 metros', model: 'PF-CF-2540', sku: 'PF-PL-005',
      desc: 'Tubería multicapa para agua fría y caliente apta para embutir o tendido a la vista.',
      specs: { Diámetro: '25 mm (3/4")', Presión: 'PN20', Largo: '4 metros', Temperatura_máx: '90 °C' },
      price: 14200, avail: 'available', stock: 19, visual: 'pipe',
    },
    {
      id: 'pf-pl-06', cat: 'plomeria', brand: 'total-tools',
      name: 'Válvula de retención bronce 1 pulgada', model: 'PF-VR-100', sku: 'PF-PL-006',
      desc: 'Válvula anti-retorno con resorte inoxidable para bombas presurizadoras y tanques elevados.',
      specs: { Diámetro: '1" BSP', Material: 'Bronce / Acero inox', Presión: '16 bar', Instalación: 'Horizontal o vertical' },
      avail: 'consult', stock: 4, visual: 'valve', // Sin precio
    },

    // 7. Pinturería y accesorios (6)
    {
      id: 'pf-pi-01', cat: 'pintureria', brand: 'sika',
      name: 'Látex interior mate lavable blanco 10 litros', model: 'PF-LI-10B', sku: 'PF-PI-001',
      desc: 'Pintura al agua de alto poder cubritivo, terminación mate uniforme y bajo salpicado.',
      specs: { Contenido: '10 litros', Terminación: 'Mate', Rendimiento: '10–12 m² por litro/mano', Secado: '1 a 3 horas' },
      price: 79400, avail: 'available', stock: 14, featured: true, visual: 'paint',
    },
    {
      id: 'pf-pi-02', cat: 'pintureria', brand: 'sika',
      name: 'Esmalte sintético convertidor 3 en 1 negro 4 litros', model: 'PF-ES-04N', sku: 'PF-PI-002',
      desc: 'Antióxido, fondo y terminación en un solo producto para rejas, portones y carpintería metálica.',
      specs: { Contenido: '4 litros', Acabado: 'Satinado / Semimate', Color: 'Negro', Base: 'Solvente' },
      price: 52800, avail: 'available', stock: 9, visual: 'paint',
    },
    {
      id: 'pf-pi-03', cat: 'pintureria', brand: 'total-tools',
      name: 'Rodillo antigota lana sintética 22 cm con mango', model: 'PF-RA-220', sku: 'PF-PI-003',
      desc: 'Pelo mediano de 11 mm termosellado para paredes lisas con pinturas al agua y látex.',
      specs: { Ancho: '220 mm', Pelo: '11 mm poliamida', Eje: 'Varilla galvanizada 8 mm', Mango: 'Ergonómico roscado' },
      price: 9800, avail: 'available', stock: 27, visual: 'roller',
    },
    {
      id: 'pf-pi-04', cat: 'pintureria', brand: 'stanley',
      name: 'Pincel profesional cerda mixta Nº 20 (50 mm)', model: 'PF-PP-020', sku: 'PF-PI-004',
      desc: 'Virola inoxidable y mango anatómico para recortes prolijos con esmaltes, barnices y látex.',
      specs: { Ancho: '50 mm (2")', Cerda: 'Mixta sintética/natural', Virola: 'Acero inoxidable' },
      price: 6400, avail: 'available', stock: 35, visual: 'brush',
    },
    {
      id: 'pf-pi-05', cat: 'pintureria', brand: 'stanley',
      name: 'Espátula pintor hoja acero inoxidable 100 mm', model: 'PF-EP-100', sku: 'PF-PI-005',
      desc: 'Hoja flexible templada de ancho uniforme para enduido, masillado y raspado de superficies.',
      specs: { Ancho_hoja: '100 mm', Material: 'Acero inoxidable', Mango: 'Bicomponente con tope metálico' },
      price: 8900, avail: 'available', stock: 20, visual: 'spatula',
    },
    {
      id: 'pf-pi-06', cat: 'pintureria', brand: 'sika',
      name: 'Barniz marino poliuretánico satinado 4 litros', model: 'PF-BM-04S', sku: 'PF-PI-006',
      desc: 'Protección UV de alta elasticidad para aberturas, pérgolas y maderas expuestas al exterior.',
      specs: { Contenido: '4 litros', Acabado: 'Satinado', Filtro_UV: 'Sí', Rendimiento: '12–14 m²/L' },
      avail: 'out_of_stock', stock: 0, price: 61500, visual: 'paint',
    },

    // 8. Adhesivos y selladores (6)
    {
      id: 'pf-ad-01', cat: 'adhesivos-selladores', brand: 'sika',
      name: 'Sellador poliuretánico gris cartucho 300 ml', model: 'PF-SP-300', sku: 'PF-AD-001',
      desc: 'Sellador elástico monocomponente para juntas de dilatación, zinguería y hormigón.',
      specs: { Contenido: '300 ml', Base: 'Poliuretano', Color: 'Gris hormigón', Pintable: 'Sí' },
      price: 13400, avail: 'available', stock: 25, visual: 'silicone',
    },
    {
      id: 'pf-ad-02', cat: 'adhesivos-selladores', brand: 'sika',
      name: 'Adhesivo epoxi bicomponente alta resistencia 500 g', model: 'PF-AE-500', sku: 'PF-AD-002',
      desc: 'Unión estructural para metal, piedra, cerámica y hormigón con curado firme sin contracción.',
      specs: { Contenido: '500 g (A+B)', Tiempo_trabajo: '40 minutos', Curado_total: '24 horas', Color: 'Gris' },
      price: 29500, avail: 'available', stock: 10, visual: 'epoxy',
    },
    {
      id: 'pf-ad-03', cat: 'adhesivos-selladores', brand: 'fischer',
      name: 'Silicona neutra transparente antihongos 280 ml', model: 'PF-SN-280', sku: 'PF-AD-003',
      desc: 'Sellado sanitario y carpintería de aluminio sin olor ácido ni corrosión sobre espejos o metales.',
      specs: { Contenido: '280 ml', Curado: 'Neutro', Color: 'Transparente', Aplicación: 'Pistola calafateadora' },
      price: 10800, avail: 'available', stock: 31, visual: 'silicone',
    },
    {
      id: 'pf-ad-04', cat: 'adhesivos-selladores', brand: 'fischer',
      name: 'Espuma de poliuretano expansiva manual 750 ml', model: 'PF-EP-750', sku: 'PF-AD-004',
      desc: 'Relleno aislante térmico y acústico para montaje de marcos, pasamuros y cavidades.',
      specs: { Contenido: '750 ml', Rendimiento: 'Hasta 45 L expandidos', Aplicación: 'Manual con cánula' },
      price: 15900, avail: 'available', stock: 17, visual: 'foam',
    },
    {
      id: 'pf-ad-05', cat: 'adhesivos-selladores', brand: 'sika',
      name: 'Sellador acrílico pintable blanco 300 ml', model: 'PF-SA-300', sku: 'PF-AD-005',
      desc: 'Sellado interior de grietas en mampostería, zócalos y encuentros entre pared y carpintería.',
      specs: { Contenido: '300 ml', Base: 'Dispersión acrílica', Color: 'Blanco', Limpieza: 'Con agua antes de curar' },
      price: 7200, avail: 'available', stock: 22, visual: 'silicone',
    },
    {
      id: 'pf-ad-06', cat: 'adhesivos-selladores', brand: 'sika',
      name: 'Anclaje químico resina vinilester 300 ml', model: 'PF-AQ-300', sku: 'PF-AD-006',
      desc: 'Fijación química sin tensión para varillas roscadas y hierros de construcción en hormigón.',
      specs: { Contenido: '300 ml', Cánulas: 'Incluye 2 mezcladoras', Uso: 'Cargas estructurales' },
      avail: 'consult', stock: 5, visual: 'epoxy', // Sin precio
    },

    // 9. Albañilería y construcción (6)
    {
      id: 'pf-al-01', cat: 'albanileria', brand: 'bremen',
      name: 'Cuchara de albañil acero forjado Nº 7 (180 mm)', model: 'PF-CA-180', sku: 'PF-AL-001',
      desc: 'Hoja templada de una sola pieza con espiga soldada y mango de madera lustrada.',
      specs: { Largo_hoja: '180 mm (Nº 7)', Material: 'Acero al carbono templado', Mango: 'Madera dura' },
      price: 16200, avail: 'available', stock: 19, visual: 'trowel',
    },
    {
      id: 'pf-al-02', cat: 'albanileria', brand: 'stanley',
      name: 'Llana dentada 10 × 10 mm para cerámicos', model: 'PF-LD-1010', sku: 'PF-AL-002',
      desc: 'Hoja de acero inoxidable con soporte de aluminio liviano y mango cerrado antideslizante.',
      specs: { Medidas_hoja: '280 × 120 mm', Diente: '10 × 10 mm', Material: 'Acero inoxidable' },
      price: 19400, avail: 'available', stock: 14, visual: 'trowel',
    },
    {
      id: 'pf-al-03', cat: 'albanileria', brand: 'total-tools',
      name: 'Balde de albañil reforzado 12 L con manija metálica', model: 'PF-BA-012', sku: 'PF-AL-003',
      desc: 'Polipropileno de alto impacto flexible resistente a golpes y mezclas cementicias.',
      specs: { Capacidad: '12 litros', Material: 'PP virgen reforzado', Asa: 'Acero galvanizado 5 mm' },
      price: 6800, avail: 'available', stock: 44, visual: 'bucket',
    },
    {
      id: 'pf-al-04', cat: 'albanileria', brand: 'total-tools',
      name: 'Pala ancha estampada cabo madera 70 cm', model: 'PF-PA-700', sku: 'PF-AL-004',
      desc: 'Chapa de acero templado con empuñadura D reforzada para carga de arena, piedra y escombro.',
      specs: { Ancho_hoja: '260 mm', Largo_total: '102 cm', Empuñadura: 'D ergonómica', Material: 'Acero SAE 1045' },
      price: 29800, avail: 'available', stock: 11, visual: 'shovel',
    },
    {
      id: 'pf-al-05', cat: 'albanileria', brand: 'stanley',
      name: 'Nivel de aluminio magnético 60 cm 3 burbujas', model: 'PF-NA-060', sku: 'PF-AL-005',
      desc: 'Perfil cajón reforzado con base imantada y lectura a 0°, 45° y 90° con precisión 0.5 mm/m.',
      specs: { Longitud: '600 mm', Burbujas: '3 (0°, 45°, 90°)', Precisión: '0.5 mm/m', Base: 'Magnética' },
      price: 31500, avail: 'available', stock: 8, visual: 'measure',
    },
    {
      id: 'pf-al-06', cat: 'albanileria', brand: 'total-tools',
      name: 'Carretilla de obra batea chapa 90 litros rueda neumática', model: 'PF-CO-090', sku: 'PF-AL-006',
      desc: 'Chasis tubular soldado con batea embutida sin costuras y llanta reforzada con rodamientos.',
      specs: { Capacidad: '90 litros', Carga_máx: '160 kg', Rueda: 'Neumática 3.50-8', Espesor_batea: '1.2 mm' },
      avail: 'consult', stock: 2, lowThreshold: 3, visual: 'wheelbarrow', // Sin precio & stock bajo
    },

    // 10. Seguridad y protección personal (6)
    {
      id: 'pf-sg-01', cat: 'seguridad', brand: 'wurth',
      name: 'Casco de seguridad industrial con arnés a cremallera', model: 'PF-CS-01', sku: 'PF-SG-001',
      desc: 'Casquete en polietileno de alta densidad con ajuste milimétrico trasero y banda antisudor.',
      specs: { Material: 'PEAD', Ajuste: 'Cremallera 6 puntos', Norma: 'IRAM 3620', Color: 'Blanco' },
      price: 16800, avail: 'available', stock: 22, visual: 'helmet',
    },
    {
      id: 'pf-sg-02', cat: 'seguridad', brand: 'wurth',
      name: 'Guantes de trabajo palma nitrilo talle L (par)', model: 'PF-GT-N09', sku: 'PF-SG-002',
      desc: 'Tejido de poliéster sin costuras con baño de nitrilo microespumado para agarre en seco y húmedo.',
      specs: { Talle: '9 (L)', Recubrimiento: 'Nitrilo', Norma: 'EN 388 (4131X)', Puño: 'Elastizado' },
      price: 5400, avail: 'available', stock: 60, visual: 'gloves',
    },
    {
      id: 'pf-sg-03', cat: 'seguridad', brand: '3m' in {} ? 'wurth' : 'wurth',
      name: 'Antiparra policarbonato antiempañante ventilación indirecta', model: 'PF-AP-10', sku: 'PF-SG-003',
      desc: 'Protección ocular panorámica contra partículas proyectadas, polvo fino y salpicaduras.',
      specs: { Lente: 'Policarbonato claro', Tratamiento: 'Antiempañante y antiraya', Banda: 'Elástica regulable' },
      price: 11900, avail: 'available', stock: 28, visual: 'goggles',
    },
    {
      id: 'pf-sg-04', cat: 'seguridad', brand: 'stanley',
      name: 'Protector auditivo tipo copa 28 dB plegable', model: 'PF-PA-28', sku: 'PF-SG-004',
      desc: 'Almohadillas acolchadas de sellado confortable para uso prolongado con maquinaria eléctrica.',
      specs: { Atenuación: 'NRR 25 dB / SNR 28 dB', Vincha: 'Acolchada regulable', Peso: '215 g' },
      price: 21500, avail: 'available', stock: 12, visual: 'earmuffs',
    },
    {
      id: 'pf-sg-05', cat: 'seguridad', brand: 'wurth',
      name: 'Pack x10 barbijos respirador P2 con válvula', model: 'PF-BR-P2', sku: 'PF-SG-005',
      desc: 'Filtración FFP2 para polvo fino de obra, lijado y corte de madera o mampostería.',
      specs: { Nivel: 'FFP2 / P2', Válvula: 'Exhalación frontal', Clip_nasal: 'Aluminio moldeable', Cantidad: '10 unidades' },
      price: 18900, avail: 'available', stock: 18, visual: 'helmet',
    },
    {
      id: 'pf-sg-06', cat: 'seguridad', brand: 'wurth',
      name: 'Botín de seguridad puntera de acero talle 42', model: 'PF-BS-42', sku: 'PF-SG-006',
      desc: 'Cuero flor hidrofugado con suela bidensidad antideslizante resistente a hidrocarburos.',
      specs: { Talle: '42', Puntera: 'Acero 200 J', Suela: 'PU bidensidad dieléctrica', Norma: 'IRAM 3610' },
      avail: 'consult', stock: 3, visual: 'helmet', // Sin precio
    },

    // 11. Jardinería y mantenimiento (6)
    {
      id: 'pf-ja-01', cat: 'jardineria', brand: 'bahco',
      name: 'Tijera de podar bypass acero templado 210 mm', model: 'PF-TP-210', sku: 'PF-JA-001',
      desc: 'Hojas rectificadas de corte limpio para ramas verdes hasta 22 mm con traba de seguridad central.',
      specs: { Largo: '210 mm', Capacidad_corte: '22 mm', Hoja: 'Acero alto carbono', Resorte: 'Voluta inoxidable' },
      price: 26400, avail: 'available', stock: 16, visual: 'pruner',
    },
    {
      id: 'pf-ja-02', cat: 'jardineria', brand: 'total-tools',
      name: 'Manguera de riego mallada 1/2" × 25 metros con acoples', model: 'PF-MR-25', sku: 'PF-JA-002',
      desc: 'Manguera tricapa anti-torsión con conectores rápidos y lanza regulable incluidos.',
      specs: { Diámetro: '1/2" (12.5 mm)', Longitud: '25 metros', Capas: '3 capas con malla poliéster', Accesorios: '2 acoples + lanza' },
      price: 38200, avail: 'available', stock: 12, visual: 'hose',
    },
    {
      id: 'pf-ja-03', cat: 'jardineria', brand: 'total-tools',
      name: 'Rastrillo metálico 14 dientes con cabo 150 cm', model: 'PF-RM-14', sku: 'PF-JA-003',
      desc: 'Cabezal de acero estampado con dientes curvos para nivelación de tierra y limpieza de hojas.',
      specs: { Dientes: '14', Ancho_cabezal: '360 mm', Cabo: 'Madera 150 cm' },
      price: 15900, avail: 'available', stock: 14, visual: 'rake',
    },
    {
      id: 'pf-ja-04', cat: 'jardineria', brand: 'einhell',
      name: 'Bordeadora eléctrica 500 W doble tanza', model: 'PF-BE-500', sku: 'PF-JA-004',
      desc: 'Cabezal giratorio 90° para perfilado de bordes, mango telescópico y rueda guía.',
      specs: { Potencia: '500 W', Ancho_corte: '300 mm', Tanza: '1.6 mm doble salida', Peso: '2.4 kg' },
      price: 112000, avail: 'available', stock: 5, visual: 'pruner',
    },
    {
      id: 'pf-ja-05', cat: 'jardineria', brand: 'stanley',
      name: 'Pala de punta jardín acero templado cabo largo', model: 'PF-PJ-110', sku: 'PF-JA-005',
      desc: 'Hoja angosta con apoyapié superior para cavado de zanjas, trasplantes y suelos compactos.',
      specs: { Largo_total: '110 cm', Hoja: 'Acero templado 290 × 200 mm', Cabo: 'Fresno barnizado' },
      price: 27800, avail: 'available', stock: 9, visual: 'shovel',
    },
    {
      id: 'pf-ja-06', cat: 'jardineria', brand: 'bahco',
      name: 'Hacha de mano 600 g mango fibra antideslizante', model: 'PF-HM-600', sku: 'PF-JA-006',
      desc: 'Cabeza acuñada con filo protegido para poda de ramas gruesas y corte de leña.',
      specs: { Peso_cabeza: '600 g', Largo_total: '380 mm', Mango: 'Fibra de vidrio bimaterial' },
      avail: 'consult', stock: 3, lowThreshold: 4, visual: 'hammer', // Sin precio
    },

    // 12. Cerrajería y herrajes (6)
    {
      id: 'pf-ch-01', cat: 'cerrajeria-herrajes', brand: 'bremen',
      name: 'Candado bronce macizo 50 mm arco acero cementado', model: 'PF-CB-050', sku: 'PF-CH-001',
      desc: 'Doble traba a bolillas de acero inoxidable con cilindro multipunto y 3 llaves incluidas.',
      specs: { Cuerpo: 'Bronce macizo 50 mm', Arco: 'Acero endurecido Ø 8 mm', Llaves: '3 llaves' },
      price: 24900, avail: 'available', stock: 21, visual: 'padlock',
    },
    {
      id: 'pf-ch-02', cat: 'cerrajeria-herrajes', brand: 'bremen',
      name: 'Cerradura de seguridad doble paleta 6 placas', model: 'PF-CS-06P', sku: 'PF-CH-002',
      desc: 'Caja de acero zincado con frente inoxidable, pestillo reversible y 2 llaves doble paleta.',
      specs: { Frente: '240 × 25 mm inoxidable', Caja: '140 × 65 mm', Combinación: '6 placas de acero', Llaves: '2 doble paleta' },
      price: 46800, avail: 'available', stock: 10, featured: true, visual: 'lock',
    },
    {
      id: 'pf-ch-03', cat: 'cerrajeria-herrajes', brand: 'bremen',
      name: 'Par de bisagras munición acero inoxidable 100 × 75 mm', model: 'PF-BM-100', sku: 'PF-CH-003',
      desc: 'Bisagras reforzadas con rulemán para puertas pesadas de madera maciza o chapa.',
      specs: { Medidas: '100 × 75 × 2.5 mm', Material: 'Acero inoxidable AISI 304', Tornillos: 'Incluidos', Cantidad: 'Par (2 unidades)' },
      price: 16400, avail: 'available', stock: 25, visual: 'hinge',
    },
    {
      id: 'pf-ch-04', cat: 'cerrajeria-herrajes', brand: 'bremen',
      name: 'Picaporte manija recta aluminio anodizado con roseta', model: 'PF-PM-01', sku: 'PF-CH-004',
      desc: 'Juego completo de doble manija con bocallave, perno flotante y tornillería de fijación.',
      specs: { Material: 'Aluminio anodizado', Terminación: 'Níquel satinado', Roseta: '52 mm redonda' },
      price: 28900, avail: 'available', stock: 15, visual: 'handle',
    },
    {
      id: 'pf-ch-05', cat: 'cerrajeria-herrajes', brand: 'bremen',
      name: 'Pasador cerrojo reforzado de aplicar 150 mm', model: 'PF-PC-150', sku: 'PF-CH-005',
      desc: 'Perno pasante de 12 mm con ojal portacandado para portones, depósitos y carpintería metálica.',
      specs: { Largo: '150 mm', Perno: '12 mm acero macizo', Terminación: 'Zincado negro' },
      price: 9600, avail: 'available', stock: 19, visual: 'lock',
    },
    {
      id: 'pf-ch-06', cat: 'cerrajeria-herrajes', brand: 'bremen',
      name: 'Cierrapuertas hidráulico brazo articulado hasta 65 kg', model: 'PF-CH-065', sku: 'PF-CH-006',
      desc: 'Doble válvula regulable de velocidad de cierre y golpe final para puertas de acceso.',
      specs: { Fuerza: 'EN 2–3 (40 a 65 kg)', Ancho_puerta: 'Hasta 950 mm', Material: 'Aluminio fundido' },
      avail: 'consult', stock: 2, lowThreshold: 3, visual: 'hinge', // Sin precio & stock bajo
    },
  ];

  // Agregar productos hasta completar exactamente 72 (ya hay 6 × 12 = 72)
  const products: Product[] = rawProducts.map((p, idx) => ({
    id: p.id,
    storeId,
    categoryId: p.cat,
    brandId: p.brand,
    name: p.name,
    slug: `${p.id}-${p.name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}`,
    model: p.model,
    sku: p.sku,
    description: p.desc,
    images: [
      {
        src: p.photo ?? `svg://${p.visual}`,
        alt: p.name,
        width: 800,
        height: 800,
        visualType: p.visual,
      },
      ...(p.photo
        ? [
            {
              src: `svg://${p.visual}`,
              alt: `${p.name} — vista técnica`,
              width: 800,
              height: 800,
              visualType: p.visual,
            },
          ]
        : []),
    ],
    specifications: p.specs,
    availability: p.avail,
    stock: p.stock,
    lowStockThreshold: p.lowThreshold ?? 5,
    regularPrice: p.price,
    featured: Boolean(p.featured),
    published: true,
    createdAt: addDays(anchorDate, -(72 - idx)),
    updatedAt: nowIso,
  }));

  // 8 Promociones: 4 activas + 1 adicional destacada activa + 1 programada + 1 vencida + 1 inactiva
  const promotions: Promotion[] = [
    {
      id: 'promo-semana-obra',
      storeId,
      title: 'Semana de la obra — Eléctricas',
      slug: 'semana-de-la-obra',
      description: 'Selección demostrativa de máquinas eléctricas para perforación, corte y desbaste.',
      productIds: ['pf-he-01', 'pf-he-02', 'pf-he-03', 'pf-he-04'],
      discountPercent: 15,
      startAt: addDays(anchorDate, -5),
      endAt: addDays(anchorDate, 14),
      active: true,
      highlighted: true,
    },
    {
      id: 'promo-manuales-taller',
      storeId,
      title: 'Equipamiento de mano',
      slug: 'equipamiento-de-mano',
      description: 'Descuento en herramientas manuales esenciales para taller y mantenimiento.',
      productIds: ['pf-hm-01', 'pf-hm-02', 'pf-hm-04', 'pf-hm-05'],
      discountPercent: 12,
      startAt: addDays(anchorDate, -3),
      endAt: addDays(anchorDate, 10),
      active: true,
      highlighted: false,
    },
    {
      id: 'promo-consumibles',
      storeId,
      title: 'Corte, mechas y fijaciones',
      slug: 'corte-mechas-fijaciones',
      description: 'Promoción demostrativa en accesorios de desgaste e insumos de montaje.',
      productIds: ['pf-ac-01', 'pf-ac-02', 'pf-ac-03', 'pf-tf-01'],
      discountPercent: 18,
      startAt: addDays(anchorDate, -7),
      endAt: addDays(anchorDate, 9),
      active: true,
      highlighted: false,
    },
    {
      id: 'promo-electricidad',
      storeId,
      title: 'Tableros e iluminación LED',
      slug: 'tableros-iluminacion',
      description: 'Protecciones eléctricas e iluminación exterior de referencia.',
      productIds: ['pf-el-01', 'pf-el-02', 'pf-el-05'],
      discountPercent: 10,
      startAt: addDays(anchorDate, -2),
      endAt: addDays(anchorDate, 12),
      active: true,
      highlighted: false,
    },
    {
      id: 'promo-pintura-sellado',
      storeId,
      title: 'Terminaciones y selladores',
      slug: 'terminaciones-selladores',
      description: 'Látex interior, esmaltes y selladores poliuretánicos con descuento de temporada.',
      productIds: ['pf-pi-01', 'pf-pi-02', 'pf-ad-01', 'pf-ad-02'],
      discountPercent: 15,
      startAt: addDays(anchorDate, -1),
      endAt: addDays(anchorDate, 16),
      active: true,
      highlighted: false,
    },
    {
      id: 'promo-programada',
      storeId,
      title: 'Especial jardinería próxima semana',
      slug: 'especial-jardineria',
      description: 'Campaña programada para probar el estado futuro en el panel administrativo.',
      productIds: ['pf-ja-01', 'pf-ja-02', 'pf-ja-04'],
      discountPercent: 20,
      startAt: addDays(anchorDate, 4),
      endAt: addDays(anchorDate, 20),
      active: true,
      highlighted: false,
    },
    {
      id: 'promo-vencida',
      storeId,
      title: 'Liquidación mes anterior',
      slug: 'liquidacion-anterior',
      description: 'Promoción finalizada para comprobar el estado vencido en administración.',
      productIds: ['pf-al-01', 'pf-al-02'],
      discountPercent: 15,
      startAt: addDays(anchorDate, -25),
      endAt: addDays(anchorDate, -4),
      active: true,
      highlighted: false,
    },
    {
      id: 'promo-inactiva',
      storeId,
      title: 'Borrador cerrajería de obra',
      slug: 'borrador-cerrajeria',
      description: 'Promoción pausada manualmente para pruebas de activación en vivo.',
      productIds: ['pf-ch-01', 'pf-ch-02'],
      discountPercent: 10,
      startAt: addDays(anchorDate, -2),
      endAt: addDays(anchorDate, 18),
      active: false,
      highlighted: false,
    },
  ];

  // 10 consultas de ejemplo (1 a 6 líneas cada una, en todos los estados)
  const quotes: QuoteRequest[] = [
    {
      id: 'q-demo-01',
      storeId,
      customerName: 'Martín Echeverría (ejemplo)',
      customerContact: '11 5555-0101',
      deliveryPreference: 'pickup',
      message: 'Necesito retirar mañana por la mañana para una reforma en cocina.',
      items: [
        { productId: 'pf-he-01', productName: 'Taladro percutor inalámbrico brushless 20V', sku: 'PF-HE-001', quantity: 1, unitPriceRef: 289000 },
        { productId: 'pf-ac-01', productName: 'Set de mechas acero rápido HSS 1 a 10 mm (19 pzas)', sku: 'PF-AC-001', quantity: 1, unitPriceRef: 38900 },
        { productId: 'pf-tf-01', productName: 'Caja x100 tarugos universales 8 mm con tornillo', sku: 'PF-TF-001', quantity: 2, unitPriceRef: 14800 },
      ],
      status: 'new',
      source: 'seed',
      statusHistory: [{ status: 'new', changedAt: addDays(anchorDate, -0.2) }],
      createdAt: addDays(anchorDate, -0.2),
      updatedAt: addDays(anchorDate, -0.2),
    },
    {
      id: 'q-demo-02',
      storeId,
      customerName: 'Constructora Norte SRL (ejemplo)',
      customerContact: 'compras@norte-ejemplo.com',
      deliveryPreference: 'shipping',
      message: 'Cotizar entrega en obra zona Vicente López. Indicar si hacen factura A.',
      items: [
        { productId: 'pf-he-03', productName: 'Rotomartillo SDS Plus 800 W 2.8 J', sku: 'PF-HE-003', quantity: 2, unitPriceRef: 315000 },
        { productId: 'pf-ac-02', productName: 'Pack x10 discos de corte fino acero inox 115 × 1.0 mm', sku: 'PF-AC-002', quantity: 5, unitPriceRef: 16500 },
        { productId: 'pf-sg-01', productName: 'Casco de seguridad industrial con arnés a cremallera', sku: 'PF-SG-001', quantity: 6, unitPriceRef: 16800 },
        { productId: 'pf-sg-02', productName: 'Guantes de trabajo palma nitrilo talle L (par)', sku: 'PF-SG-002', quantity: 12, unitPriceRef: 5400 },
        { productId: 'pf-al-03', productName: 'Balde de albañil reforzado 12 L con manija metálica', sku: 'PF-AL-003', quantity: 8, unitPriceRef: 6800 },
      ],
      status: 'new',
      source: 'seed',
      statusHistory: [{ status: 'new', changedAt: addDays(anchorDate, -0.5) }],
      createdAt: addDays(anchorDate, -0.5),
      updatedAt: addDays(anchorDate, -0.5),
    },
    {
      id: 'q-demo-03',
      storeId,
      customerName: 'Lucía Fernández (ejemplo)',
      customerContact: '11 5555-0103',
      deliveryPreference: 'undecided',
      message: '¿Tienen stock inmediato del esmalte negro y rodillos?',
      items: [
        { productId: 'pf-pi-01', productName: 'Látex interior mate lavable blanco 10 litros', sku: 'PF-PI-001', quantity: 2, unitPriceRef: 79400 },
        { productId: 'pf-pi-02', productName: 'Esmalte sintético convertidor 3 en 1 negro 4 litros', sku: 'PF-PI-002', quantity: 1, unitPriceRef: 52800 },
        { productId: 'pf-pi-03', productName: 'Rodillo antigota lana sintética 22 cm con mango', sku: 'PF-PI-003', quantity: 2, unitPriceRef: 9800 },
        { productId: 'pf-pi-04', productName: 'Pincel profesional cerda mixta Nº 20 (50 mm)', sku: 'PF-PI-004', quantity: 2, unitPriceRef: 6400 },
      ],
      status: 'contacted',
      source: 'seed',
      internalNote: 'Se respondió por WhatsApp confirmando disponibilidad en mostrador.',
      statusHistory: [
        { status: 'new', changedAt: addDays(anchorDate, -1) },
        { status: 'contacted', changedAt: addDays(anchorDate, -0.8), note: 'Respondido por WhatsApp' },
      ],
      createdAt: addDays(anchorDate, -1),
      updatedAt: addDays(anchorDate, -0.8),
    },
    {
      id: 'q-demo-04',
      storeId,
      customerName: 'Estudio Arq. Salgado (ejemplo)',
      customerContact: '11 5555-0104',
      deliveryPreference: 'shipping',
      message: 'Listado eléctrico preliminar para tablero principal.',
      items: [
        { productId: 'pf-el-01', productName: 'Interruptor termomagnético bipolar 2×25 A curva C', sku: 'PF-EL-001', quantity: 6, unitPriceRef: 19800 },
        { productId: 'pf-el-02', productName: 'Interruptor diferencial disyuntor 2×40 A 30 mA', sku: 'PF-EL-002', quantity: 2, unitPriceRef: 54900 },
        { productId: 'pf-el-03', productName: 'Rollo cable unipolar normalizado 2.5 mm² × 100 m', sku: 'PF-EL-003', quantity: 3, unitPriceRef: 84500 },
        { productId: 'pf-el-04', productName: 'Módulo tomacorriente doble 10 A con bastidor completo', sku: 'PF-EL-004', quantity: 14, unitPriceRef: 7800 },
        { productId: 'pf-el-05', productName: 'Reflector LED exterior 50 W luz fría IP65', sku: 'PF-EL-005', quantity: 2, unitPriceRef: 22900 },
        { productId: 'pf-el-06', productName: 'Tablero embutir 12 módulos DIN puerta fumé', sku: 'PF-EL-006', quantity: 1 },
      ],
      status: 'quoted',
      source: 'seed',
      internalNote: 'Presupuesto enviado con descuento por transferencia.',
      statusHistory: [
        { status: 'new', changedAt: addDays(anchorDate, -2) },
        { status: 'quoted', changedAt: addDays(anchorDate, -1.5) },
      ],
      createdAt: addDays(anchorDate, -2),
      updatedAt: addDays(anchorDate, -1.5),
    },
    {
      id: 'q-demo-05',
      storeId,
      customerName: 'Diego Morales (ejemplo)',
      customerContact: '11 5555-0105',
      deliveryPreference: 'pickup',
      items: [
        { productId: 'pf-ch-02', productName: 'Cerradura de seguridad doble paleta 6 placas', sku: 'PF-CH-002', quantity: 1, unitPriceRef: 46800 },
        { productId: 'pf-ch-03', productName: 'Par de bisagras munición acero inoxidable 100 × 75 mm', sku: 'PF-CH-003', quantity: 2, unitPriceRef: 16400 },
      ],
      status: 'closed',
      source: 'seed',
      internalNote: 'Retiró en local.',
      statusHistory: [
        { status: 'new', changedAt: addDays(anchorDate, -4) },
        { status: 'closed', changedAt: addDays(anchorDate, -3.5) },
      ],
      createdAt: addDays(anchorDate, -4),
      updatedAt: addDays(anchorDate, -3.5),
    },
    {
      id: 'q-demo-06',
      storeId,
      customerName: 'Taller Mecánico Sur (ejemplo)',
      customerContact: '11 5555-0106',
      deliveryPreference: 'pickup',
      items: [
        { productId: 'pf-hm-04', productName: 'Juego de llaves combinadas 8 a 19 mm (12 pzas)', sku: 'PF-HM-004', quantity: 1, unitPriceRef: 68200 },
        { productId: 'pf-tf-04', productName: 'Surtido x150 bulones hexagonales con tuerca y arandela', sku: 'PF-TF-004', quantity: 2, unitPriceRef: 36500 },
      ],
      status: 'quoted',
      source: 'seed',
      createdAt: addDays(anchorDate, -3),
      updatedAt: addDays(anchorDate, -2.5),
    },
    {
      id: 'q-demo-07',
      storeId,
      customerName: 'Andrea Gómez (ejemplo)',
      customerContact: '11 5555-0107',
      deliveryPreference: 'shipping',
      items: [
        { productId: 'pf-ja-02', productName: 'Manguera de riego mallada 1/2" × 25 metros con acoples', sku: 'PF-JA-002', quantity: 1, unitPriceRef: 38200 },
        { productId: 'pf-ja-01', productName: 'Tijera de podar bypass acero templado 210 mm', sku: 'PF-JA-001', quantity: 1, unitPriceRef: 26400 },
      ],
      status: 'closed',
      source: 'seed',
      createdAt: addDays(anchorDate, -6),
      updatedAt: addDays(anchorDate, -5),
    },
    {
      id: 'q-demo-08',
      storeId,
      customerName: 'Carlos Pereyra (ejemplo)',
      customerContact: '11 5555-0108',
      deliveryPreference: 'pickup',
      items: [
        { productId: 'pf-pl-01', productName: 'Llave de paso esférica bronce 3/4" manija mariposa', sku: 'PF-PL-001', quantity: 3, unitPriceRef: 15600 },
        { productId: 'pf-pl-02', productName: 'Pack x10 codos termofusión 20 mm 90°', sku: 'PF-PL-002', quantity: 2, unitPriceRef: 8400 },
        { productId: 'pf-pl-04', productName: 'Pack x5 cintas de teflón alta densidad 19 mm × 15 m', sku: 'PF-PL-004', quantity: 1, unitPriceRef: 7500 },
      ],
      status: 'contacted',
      source: 'seed',
      createdAt: addDays(anchorDate, -5),
      updatedAt: addDays(anchorDate, -4.5),
    },
    {
      id: 'q-demo-09',
      storeId,
      customerName: 'Mantenimiento Integral (ejemplo)',
      customerContact: '11 5555-0109',
      deliveryPreference: 'undecided',
      items: [
        { productId: 'pf-ad-01', productName: 'Sellador poliuretánico gris cartucho 300 ml', sku: 'PF-AD-001', quantity: 6, unitPriceRef: 13400 },
      ],
      status: 'discarded',
      source: 'seed',
      internalNote: 'El cliente suspendió la reparación.',
      createdAt: addDays(anchorDate, -8),
      updatedAt: addDays(anchorDate, -7),
    },
    {
      id: 'q-demo-10',
      storeId,
      customerName: 'Pablo Quiroga (ejemplo)',
      customerContact: '11 5555-0110',
      deliveryPreference: 'pickup',
      items: [
        { productId: 'pf-he-02', productName: 'Amoladora angular 115 mm 900 W', sku: 'PF-HE-002', quantity: 1, unitPriceRef: 154000 },
        { productId: 'pf-ac-03', productName: 'Disco diamantado segmentado hormigón 115 mm', sku: 'PF-AC-003', quantity: 2, unitPriceRef: 24200 },
        { productId: 'pf-sg-03', productName: 'Antiparra policarbonato antiempañante ventilación indirecta', sku: 'PF-SG-003', quantity: 1, unitPriceRef: 11900 },
      ],
      status: 'closed',
      source: 'seed',
      createdAt: addDays(anchorDate, -10),
      updatedAt: addDays(anchorDate, -9),
    },
  ];

  const activities: ActivityEvent[] = [
    {
      id: 'act-seed-1',
      storeId,
      entityType: 'quote',
      entityId: 'q-demo-01',
      action: 'created',
      summary: 'Nueva consulta de ejemplo de Martín Echeverría (3 ítems)',
      createdAt: addDays(anchorDate, -0.2),
    },
    {
      id: 'act-seed-2',
      storeId,
      entityType: 'promotion',
      entityId: 'promo-semana-obra',
      action: 'updated',
      summary: 'Campaña «Semana de la obra — Eléctricas» activa (15% OFF)',
      createdAt: addDays(anchorDate, -1),
    },
    {
      id: 'act-seed-3',
      storeId,
      entityType: 'product',
      entityId: 'pf-he-01',
      action: 'published',
      summary: 'Catálogo inicial de demostración cargado con 72 productos',
      createdAt: addDays(anchorDate, -2),
    },
  ];

  return {
    store,
    settings,
    categories,
    brands,
    products,
    promotions,
    quotes,
    activities,
  };
}
