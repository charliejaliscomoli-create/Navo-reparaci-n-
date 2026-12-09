import type { KnowledgeArticle, SchematicDocument } from '../types/electrofix';

export const BUILTIN_SCHEMATICS: SchematicDocument[] = [
  {
    id: 'sch-arch-usbc-pd',
    brand: 'Referencia Genérica Abierta',
    exactModel: 'Arquitectura USB Type-C Power Delivery (No específica de modelo)',
    boardRevision: 'Estándar USB-IF PD 3.0 / 3.1',
    docType: 'Diagrama de bloques',
    origin: 'Especificación técnica pública USB Implementers Forum (esquema educativo)',
    docDate: '2024',
    version: 'Rev 1.0',
    verificationStatus: 'verified',
    sourceReference: 'USB Type-C & USB Power Delivery Architectural Reference',
    licenseNotice: 'Material técnico educativo de referencia abierta. No corresponde a ningún modelo comercial específico.',
    fileType: 'vector',
    vectorDiagramId: 'usbc_pd',
    notes: 'Muestra la separación funcional entre VBUS, líneas CC1/CC2 de negociación, controlador PD, pares diferenciales D+/D- (USB 2.0) y protecciones ESD/OVP. Antes de medir un equipo real, consultar el esquema exacto del fabricante.',
    ownerId: 'system',
    isPublic: true,
    isBuiltIn: true,
  },
  {
    id: 'sch-arch-pmic-tree',
    brand: 'Referencia Genérica Abierta',
    exactModel: 'Árbol de Alimentación Móvil PMIC Buck/LDO (No específica de modelo)',
    boardRevision: 'Referencia didáctica multiplataforma',
    docType: 'Diagrama de alimentación',
    origin: 'Documentación educativa de arquitectura móvil ELECTROFIX',
    docDate: '2024',
    version: 'Rev 1.0',
    verificationStatus: 'verified',
    sourceReference: 'Arquitectura estándar de secuenciación PMIC en dispositivos portátiles',
    licenseNotice: 'Diagrama conceptual libre de derechos de fabricante. No usar como reemplazo de un mapa de placa específico.',
    fileType: 'vector',
    vectorDiagramId: 'pmic_tree',
    notes: 'Ilustra la secuencia típica: Batería / VBUS -> Charger IC -> Línea principal del sistema (VSYS) -> PMIC -> Convertidores Buck (CPU/GPU/DRAM) y LDOs (sensores, E/S, reloj).',
    ownerId: 'system',
    isPublic: true,
    isBuiltIn: true,
  },
  {
    id: 'sch-arch-vrm-buck',
    brand: 'Referencia Genérica Abierta',
    exactModel: 'Etapa Regulador Buck Síncrono VRM de Portátil (No específica de modelo)',
    boardRevision: 'Topología estándar MOSFET High/Low + Inductor',
    docType: 'Diagrama de circuitos',
    origin: 'Referencia de ingeniería de potencia DC-DC',
    docDate: '2024',
    version: 'Rev 1.0',
    verificationStatus: 'verified',
    sourceReference: 'Topología estándar Buck síncrono multifase en placas base x86/ARM',
    licenseNotice: 'Diagrama de topología estándar con fines formativos. Los valores reales dependen del datasheet del controlador PWM.',
    fileType: 'vector',
    vectorDiagramId: 'vrm_buck',
    notes: 'Explica el funcionamiento del controlador PWM, MOSFET de lado alto (HS), MOSFET de lado bajo (LS), inductor de potencia, capacitores de filtrado y red de realimentación (FB).',
    ownerId: 'system',
    isPublic: true,
    isBuiltIn: true,
  },
  {
    id: 'sch-lab-mobile-board',
    brand: 'Referencia de Laboratorio',
    exactModel: 'Placa lógica móvil de muestra (Inspección visual didáctica)',
    boardRevision: 'Muestra de laboratorio',
    docType: 'Vista de componentes',
    origin: 'Banco de inspección óptica ELECTROFIX',
    docDate: '2025',
    version: '1.0',
    verificationStatus: 'partial',
    sourceReference: 'Fotografía macro de referencia de laboratorio para entrenamiento visual',
    licenseNotice: 'Uso interno de referencia visual educativa. Las designaciones concretas dependen del dispositivo real bajo prueba.',
    fileType: 'image',
    fileUrl: '/src/assets/images/sample_mobile_logic_board_1796812116990.jpg',
    notes: 'Vista superior de referencia para identificar encapsulados BGA, memoria NAND, bobinas de potencia, condensadores de desacoplo y conectores FPC.',
    ownerId: 'system',
    isPublic: true,
    isBuiltIn: true,
  },
  {
    id: 'sch-lab-laptop-vrm',
    brand: 'Referencia de Laboratorio',
    exactModel: 'Sección VRM y controlador USB-C PD de portátil (Muestra didáctica)',
    boardRevision: 'Muestra de laboratorio',
    docType: 'Mapa de placa',
    origin: 'Banco de inspección óptica ELECTROFIX',
    docDate: '2025',
    version: '1.0',
    verificationStatus: 'partial',
    sourceReference: 'Fotografía macro de etapa VRM para entrenamiento en análisis de placa',
    licenseNotice: 'Uso interno de referencia visual educativa. Consultar siempre el boardview oficial del OEM antes de intervenir.',
    fileType: 'image',
    fileUrl: '/src/assets/images/sample_laptop_vrm_board_1796812118070.jpg',
    notes: 'Muestra inductores marcados R33, etapas MOSFET de potencia, capacitores de polímero y controlador USB-C PD cercano al receptáculo.',
    ownerId: 'system',
    isPublic: true,
    isBuiltIn: true,
  },
];

export const BUILTIN_KNOWLEDGE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'kb-power-sequencing',
    ownerId: 'system',
    title: 'Metodología segura de diagnóstico en fallas de no encendido ("No Power")',
    category: 'Diagnóstico de placas',
    brand: 'Multimarca',
    model: 'Dispositivos portátiles y portátiles DC',
    summary: 'Protocolo paso a paso sin inventar mediciones: inspección visual, consumo en fuente regulada, detección térmica y verificación de cortocircuitos en líneas principales.',
    content: `1. Inspección visual previa bajo microscopio
Antes de aplicar energía, revisar conectores de batería y USB-C buscando pines doblados, sulfatación por humedad, componentes fisurados o marcas de recalentamiento.

2. Medición en frío (equipo sin batería ni cargador)
Con multímetro en escala de continuidad/ohmios o modo diodo respecto a masa (GND), comprobar si existe continuidad directa cercana a 0 Ω en las líneas principales de entrada o salida de los reguladores primarios (sin inyectar tensión de entrada sin límite de corriente).

3. Uso de fuente de alimentación de laboratorio limitada en corriente
Si no hay corto franco, conectar con limitación conservadora de corriente y observar el comportamiento del amperímetro en reposo (antes de pulsar Power) y durante el pulso de encendido:
- Consumo inmediato antes de pulsar Power: posible fuga en línea principal siempre activa (B+ / VSYS / PPBUS).
- Consumo nulo al pulsar Power: posible fallo en botón, ausencia de tensión de habilitación o PMIC/EC sin alimentación.
- Consumo fijo bajo que cae a cero: posible fallo de secuencia secundaria o comunicación I2C/SPI con memoria/SoC.

4. Advertencia de seguridad
Nunca aplicar este método en el lado primario de fuentes conectadas a la red eléctrica AC ni sobre baterías Li-Ion dañadas o inflamadas.`,
    verificationStatus: 'verified',
    sources: ['Buenas prácticas estándar IPC / Microelectrónica de reparación'],
    isPublic: true,
    isBuiltIn: true,
  },
  {
    id: 'kb-usbc-pd-negotiation',
    ownerId: 'system',
    title: 'Fundamentos de negociación USB-C Power Delivery (líneas CC1/CC2 y VBUS)',
    category: 'Alimentación eléctrica',
    brand: 'Estándar USB-IF',
    model: 'USB Type-C PD 2.0 / 3.0 / 3.1',
    summary: 'Cómo negocian 5V, 9V, 15V y 20V los equipos modernos antes de habilitar el flujo principal de carga.',
    content: `En un puerto USB Type-C estándar, el cargador no entrega 20V de forma inmediata al conectar el cable.

Secuencia básica:
1. Detección de conexión mediante resistencias Rp (en fuente) y Rd (5.1 kΩ típicas en dispositivo receptor) sobre los pines CC1 y CC2.
2. Si ambos pines CC están abiertos, dañados o en cortocircuito por suciedad/humedad en el receptáculo, el cargador PD no entregará VBUS (0V) o quedará limitado a 5V sin negociación rápida.
3. Una vez detectada la conexión a 5V iniciales, el controlador PD del dispositivo intercambia paquetes BMC por la línea CC activa para solicitar el perfil de tensión/corriente requerido (PDO).
4. En fallas donde un portátil o teléfono no carga o solo carga a 5V lentos, inspeccionar primero el estado mecánico del conector USB-C, sus pines CC y las protecciones ESD cercanas antes de sustituir el controlador PD.`,
    verificationStatus: 'verified',
    sources: ['USB Type-C Cable and Connector Specification', 'USB Power Delivery Specification'],
    isPublic: true,
    isBuiltIn: true,
  },
  {
    id: 'kb-esd-battery-safety',
    ownerId: 'system',
    title: 'Protocolo de seguridad ESD, baterías Li-Ion y equipos conectados a red eléctrica',
    category: 'Seguridad técnica',
    brand: 'General',
    model: 'Taller profesional',
    summary: 'Criterios obligatorios de prevención de descarga electrostática, riesgo térmico químico en baterías y aislamiento en alta tensión.',
    content: `Protección ESD (Descarga Electrostática):
- Utilizar tapete ESD conectado a tierra mediante resistencia de seguridad (típicamente 1 MΩ) y pulsera antiestática al manipular placas expuestas.
- Los componentes CMOS modernos (SoC, NAND, sensores) pueden sufrir daño latente con descargas imperceptibles para el tacto humano (< 2000 V).

Manipulación de baterías de Litio (Li-Ion / Li-Po):
- Desconectar siempre el conector de batería antes de desconectar o conectar pantallas, cámaras o placas auxiliares.
- Si una batería está perforada, hinchada, desprende olor dulce/químico o supera temperatura anormal, NO intentar descargarla bruscamente ni pincharla; aislarla en contenedor ignífugo con arena/vermiculita en área ventilada.
- No aplicar calor directo (> 60 °C) sobre celdas de batería al despegarlas; usar alcohol isopropílico en los bordes adhesivos sin palancas metálicas punzantes.

Circuitos de Alta Tensión y Red AC:
- Fuentes de TV, fuentes ATX, monitores y amplificadores de red almacenan carga letal en capacitores primarios (300–450 V DC) incluso tras desenchufarse.
- Estas reparaciones deben ser realizadas únicamente por personal cualificado con transformador de aislamiento, sondas diferenciales y descarga controlada verificada con multímetro.`,
    verificationStatus: 'verified',
    sources: ['Normativa ESD ANSI/ESD S20.20', 'Manuales de seguridad en laboratorio electrónico'],
    isPublic: true,
    isBuiltIn: true,
  },
];
