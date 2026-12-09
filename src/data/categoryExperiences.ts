import { BRAND_CONFIG } from '../config/brand.config';

export interface CategoryQuickFocus {
  label: string;
  detail: string;
  searchQuery?: string;
}

export interface CategoryExperience {
  eyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  heroAlt: string;
  advisorTitle: string;
  advisorNote: string;
  focuses: CategoryQuickFocus[];
}

export const CATEGORY_EXPERIENCES: Record<string, CategoryExperience> = {
  'herramientas-manuales': {
    eyebrow: 'Taller y precisión mecánica',
    heroTitle: 'Herramientas manuales diseñadas para durar en obra',
    heroSubtitle:
      'Acero al cromo vanadio, mangos ergonómicos antideslizantes y medición exacta para carpintería, montaje y mantenimiento diario.',
    heroImage: BRAND_CONFIG.images.heroWorkshopWall,
    heroAlt: 'Tablero de herramientas manuales organizadas en taller industrial',
    advisorTitle: 'Asesoramiento en herramientas de mano',
    advisorNote:
      '¿Necesitás armar un juego completo para taller o cuadrilla? Te cotizamos llaves por medida, destornilladores aislados y cintas métricas en stock.',
    focuses: [
      { label: 'Golpe y carpintería', detail: 'Martillos, mazas y serruchos', searchQuery: 'martillo' },
      { label: 'Ajuste y torque', detail: 'Llaves combinadas y criquets', searchQuery: 'llave' },
      { label: 'Medición y trazado', detail: 'Cintas métricas y niveles', searchQuery: 'cinta' },
    ],
  },
  'herramientas-electricas': {
    eyebrow: 'Potencia profesional e inalámbrica',
    heroTitle: 'Equipos eléctricos preparados para trabajo continuo',
    heroSubtitle:
      'Taladros brushless, amoladoras angulares, rotomartillos SDS Plus y sierras con potencia real y repuestos compatibles.',
    heroImage: BRAND_CONFIG.images.heroTools,
    heroAlt: 'Herramientas eléctricas y baterías de alto rendimiento sobre banco de trabajo',
    advisorTitle: 'Elegí el equipo según el material',
    advisorNote:
      'Consultanos por amperaje de baterías, encastres SDS Plus o potencia en watts para hormigón, metal o madera.',
    focuses: [
      { label: 'Perforación', detail: 'Taladros y rotomartillos', searchQuery: 'taladro' },
      { label: 'Corte y desbaste', detail: 'Amoladoras angulares', searchQuery: 'amoladora' },
      { label: 'Atornillado rápido', detail: 'Línea inalámbrica 18V/20V', searchQuery: 'atornillador' },
    ],
  },
  'accesorios-herramientas': {
    eyebrow: 'Consumibles y alto rendimiento',
    heroTitle: 'Mechas, discos y puntas para cada superficie',
    heroSubtitle:
      'Aumentá la vida útil de tus máquinas usando discos de corte fino, mechas de widia, hojas bimetálicas y abrasivos calibrados.',
    heroImage: BRAND_CONFIG.images.angleGrinder,
    heroAlt: 'Amoladora con disco abrasivo y accesorios de corte industrial',
    advisorTitle: 'Compatibilidad de encastres y diámetros',
    advisorNote:
      'Verificamos diámetro de eje, RPM máximas y tipo de encastre para que el accesorio rinda en tu herramienta.',
    focuses: [
      { label: 'Discos de corte', detail: 'Acero, inoxidable y hormigón', searchQuery: 'disco' },
      { label: 'Mechas y brocas', detail: 'Widia, acero rápido y madera', searchQuery: 'mecha' },
      { label: 'Lijas y puntas', detail: 'Acabado y atornillado', searchQuery: 'punta' },
    ],
  },
  'tornilleria-fijaciones': {
    eyebrow: 'Fijación estructural y montaje',
    heroTitle: 'Tornillería, tarugos y anclajes por unidad o caja',
    heroSubtitle:
      'Stock permanente en autoperforantes, tirafondos, bulonería galvanizada y fijaciones técnicas para mampostería y durlock.',
    heroImage: BRAND_CONFIG.images.fastenersKit,
    heroAlt: 'Surtido de tornillos, tuercas, arandelas y fijaciones técnicas',
    advisorTitle: 'Cálculo de fijaciones para tu proyecto',
    advisorNote:
      'Pasanos espesor de chapa, placa o carga a soportar y te armamos la lista exacta de tornillos y tarugos.',
    focuses: [
      { label: 'Para madera y placa', detail: 'Tornillos punta aguja y T2', searchQuery: 'tornillo' },
      { label: 'Anclajes de pared', detail: 'Tarugos y fijaciones químicas', searchQuery: 'tarugo' },
      { label: 'Bulonería', detail: 'Tuercas, arandelas y varillas', searchQuery: 'bulon' },
    ],
  },
  electricidad: {
    eyebrow: 'Tableros e instalaciones seguras',
    heroTitle: 'Materiales eléctricos normalizados para obra y hogar',
    heroSubtitle:
      'Conductores unipolares, térmicas, disyuntores diferenciales, llaves de luz e iluminación LED de alta eficiencia.',
    heroImage: BRAND_CONFIG.images.heroKit,
    heroAlt: 'Equipamiento técnico y soluciones eléctricas de instalación',
    advisorTitle: 'Seguridad eléctrica certificada',
    advisorNote:
      'Te asesoramos con la sección de cable adecuada y la curva de disparo para tableros domiciliarios o de taller.',
    focuses: [
      { label: 'Protecciones', detail: 'Térmicas y disyuntores', searchQuery: 'termica' },
      { label: 'Cableado', detail: 'Cables unipolares y taller', searchQuery: 'cable' },
      { label: 'Iluminación y módulos', detail: 'Tomacorrientes e interruptores', searchQuery: 'led' },
    ],
  },
  plomeria: {
    eyebrow: 'Conducción de agua y sanitarios',
    heroTitle: 'Soluciones de plomería, termofusión y sellado hidráulico',
    heroSubtitle:
      'Caños, codos, llaves de paso, flexibles mallados y cintas selladoras para reparaciones rápidas o instalaciones completas.',
    heroImage: BRAND_CONFIG.images.heroStore,
    heroAlt: 'Pasillo de insumos de plomería y ferretería general',
    advisorTitle: 'Diámetros y roscas sin margen de error',
    advisorNote:
      'Consultanos por medidas en milímetros o pulgadas, adaptadores de transición y selladores de alta presión.',
    focuses: [
      { label: 'Termofusión', detail: 'Caños, codos y uniones', searchQuery: 'caño' },
      { label: 'Grifería y paso', detail: 'Válvulas y flexibles', searchQuery: 'llave' },
      { label: 'Sellado hidráulico', detail: 'Teflón y selladores', searchQuery: 'teflon' },
    ],
  },
  pintureria: {
    eyebrow: 'Terminación, protección y color',
    heroTitle: 'Pinturas, esmaltes y accesorios para acabado parejo',
    heroSubtitle:
      'Látex interior/exterior, antióxidos, barnices, rodillos antigota y pinceles de cerda seleccionados para obra y refacción.',
    heroImage: BRAND_CONFIG.images.heroStore,
    heroAlt: 'Línea de pinturería, rodillos y recubrimientos protectores',
    advisorTitle: 'Rendimiento por metro cuadrado',
    advisorNote:
      'Calculamos litros necesarios según superficie, manos recomendadas y tipo de rodillo o diluyente.',
    focuses: [
      { label: 'Muros y cielorrasos', detail: 'Látex e impermeabilizantes', searchQuery: 'latex' },
      { label: 'Hierro y madera', detail: 'Esmaltes sintéticos y barnices', searchQuery: 'esmalte' },
      { label: 'Aplicación', detail: 'Rodillos, pinceles y cintas', searchQuery: 'rodillo' },
    ],
  },
  'adhesivos-selladores': {
    eyebrow: 'Sellado técnico e impermeabilización',
    heroTitle: 'Adhesivos estructurales, siliconas y espumas expansivas',
    heroSubtitle:
      'Fórmulas neutras y acéticas, adhesivos epoxi bicomponente, selladores de poliuretano y pegamentos de contacto profesional.',
    heroImage: BRAND_CONFIG.images.heroKit,
    heroAlt: 'Selladores técnicos y adhesivos para construcción y montaje',
    advisorTitle: 'Elegí el sellador para cada unión',
    advisorNote:
      'Diferenciamos siliconas sanitarias antihongo, selladores pintables para grietas y adhesivos para PVC o metal.',
    focuses: [
      { label: 'Siliconas', detail: 'Acética, neutra y sanitaria', searchQuery: 'silicona' },
      { label: 'Montaje y epoxi', detail: 'Uniones de alta resistencia', searchQuery: 'epoxi' },
      { label: 'Aislación', detail: 'Espuma poliuretánica', searchQuery: 'espuma' },
    ],
  },
  albanileria: {
    eyebrow: 'Obra gruesa y terminaciones',
    heroTitle: 'Herramientas de albañilería reforzadas para obra',
    heroSubtitle:
      'Cucharas forjadas, llanas dentadas, fratachos, baldes reforzados, palas y niveles listos para trabajo exigente.',
    heroImage: BRAND_CONFIG.images.heroStore,
    heroAlt: 'Herramientas de albañilería y construcción sobre salón comercial',
    advisorTitle: 'Equipamiento completo de cuadrilla',
    advisorNote:
      'Armá tu pedido mayorista o de reposición de obra con disponibilidad real y retiro inmediato.',
    focuses: [
      { label: 'Mezcla y carga', detail: 'Palas, baldes y carretillas', searchQuery: 'pala' },
      { label: 'Revoque y cerámica', detail: 'Cucharas, llanas y fratachos', searchQuery: 'cuchara' },
      { label: 'Nivelación', detail: 'Niveles, plomadas e hilos', searchQuery: 'nivel' },
    ],
  },
  seguridad: {
    eyebrow: 'Protección personal certificada',
    heroTitle: 'Elementos de protección para trabajar con respaldo',
    heroSubtitle:
      'Guantes moteados y de descarne, antiparras antiempaño, protectores auditivos, cascos y mascarillas filtrantes.',
    heroImage: BRAND_CONFIG.images.heroWorkshopWall,
    heroAlt: 'Elementos de seguridad industrial y protección personal en taller',
    advisorTitle: 'Dotación de EPP para obra y taller',
    advisorNote:
      'Cotizamos reposiciones por unidad o pack por cuadrilla para cumplir normas de higiene y seguridad.',
    focuses: [
      { label: 'Protección de manos', detail: 'Guantes nitrilo, cuero y moteados', searchQuery: 'guante' },
      { label: 'Visual y auditiva', detail: 'Antiparras y protectores', searchQuery: 'antiparra' },
      { label: 'Cabeza y respiración', detail: 'Cascos y barbijos', searchQuery: 'casco' },
    ],
  },
  jardineria: {
    eyebrow: 'Exterior, riego y mantenimiento',
    heroTitle: 'Herramientas de jardín, poda y riego reforzado',
    heroSubtitle:
      'Mangueras antitorsión, acoples rápidos, tijeras de poda de filo templado, rastrillos y palas para parques y patios.',
    heroImage: BRAND_CONFIG.images.heroStore,
    heroAlt: 'Insumos de jardinería, poda y riego comercial',
    advisorTitle: 'Cuidado de espacios verdes y riego',
    advisorNote:
      'Consultanos por largos de manguera, picos regulables y repuestos para mantenimiento residencial.',
    focuses: [
      { label: 'Riego y mangueras', detail: 'Mangueras y acoples rápidos', searchQuery: 'manguera' },
      { label: 'Poda y corte', detail: 'Tijeras, serruchos y hachas', searchQuery: 'tijera' },
      { label: 'Suelo y limpieza', detail: 'Palas y rastrillos', searchQuery: 'pala' },
    ],
  },
  'cerrajeria-herrajes': {
    eyebrow: 'Seguridad física y carpintería',
    heroTitle: 'Candados, cerraduras y herrajes de alta durabilidad',
    heroSubtitle:
      'Candados de bronce macizo, cerraduras de embutir, bisagras reforzadas, pasadores y manijas para aberturas metálicas o de madera.',
    heroImage: BRAND_CONFIG.images.fastenersKit,
    heroAlt: 'Herrajes, cerraduras y candados de seguridad',
    advisorTitle: 'Compatibilidad de cerraduras y frentes',
    advisorNote:
      'Ayudamos a identificar medidas de caja, mano de apertura y reemplazos directos sin modificar la puerta.',
    focuses: [
      { label: 'Candados', detail: 'Bronce y acero cementado', searchQuery: 'candado' },
      { label: 'Cerraduras', detail: 'De embutir y seguridad', searchQuery: 'cerradura' },
      { label: 'Herrajes', detail: 'Bisagras, pasadores y topes', searchQuery: 'bisagra' },
    ],
  },
};

export function getCategoryExperience(
  slug: string,
  fallbackName: string,
  fallbackDescription: string,
  fallbackImage?: string
): CategoryExperience {
  const matched = CATEGORY_EXPERIENCES[slug];
  if (matched) return matched;

  return {
    eyebrow: 'Departamento especializado',
    heroTitle: fallbackName,
    heroSubtitle: fallbackDescription,
    heroImage: fallbackImage ?? BRAND_CONFIG.images.heroStore,
    heroAlt: fallbackName,
    advisorTitle: `Asesoramiento en ${fallbackName}`,
    advisorNote:
      'Escribinos por WhatsApp si necesitás confirmar medidas, compatibilidad o disponibilidad inmediata en mostrador.',
    focuses: [
      { label: 'Stock disponible', detail: 'Artículos listos para cotizar' },
      { label: 'Marcas líderes', detail: 'Calidad garantizada en mostrador' },
      { label: 'Envío o retiro', detail: 'Despacho por Andreani y retiro local' },
    ],
  };
}
