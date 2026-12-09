import { useMemo, useState } from 'react';
import { Calculator, Cpu, Search } from 'lucide-react';

type ToolTab = 'ohm' | 'resistor' | 'units' | 'codes' | 'dictionary';

const COLOR_BANDS = [
  { name: 'Negro', value: 0, mult: 1, hex: '#111827', tol: null },
  { name: 'Marrón', value: 1, mult: 10, hex: '#78350F', tol: '±1%' },
  { name: 'Rojo', value: 2, mult: 100, hex: '#DC2626', tol: '±2%' },
  { name: 'Naranja', value: 3, mult: 1000, hex: '#EA580C', tol: null },
  { name: 'Amarillo', value: 4, mult: 10000, hex: '#EAB308', tol: null },
  { name: 'Verde', value: 5, mult: 100000, hex: '#16A34A', tol: '±0.5%' },
  { name: 'Azul', value: 6, mult: 1000000, hex: '#2563EB', tol: '±0.25%' },
  { name: 'Violeta', value: 7, mult: 10000000, hex: '#7C3AED', tol: '±0.1%' },
  { name: 'Gris', value: 8, mult: 100000000, hex: '#6B7280', tol: '±0.05%' },
  { name: 'Blanco', value: 9, mult: 1000000000, hex: '#F3F4F6', tol: null },
  { name: 'Dorado', value: -1, mult: 0.1, hex: '#D97706', tol: '±5%' },
  { name: 'Plateado', value: -2, mult: 0.01, hex: '#9CA3AF', tol: '±10%' },
];

const EIA96_BASE: Record<string, number> = {
  '01': 100, '02': 102, '03': 105, '04': 107, '05': 110, '06': 113, '07': 115, '08': 118,
  '09': 121, '10': 124, '11': 127, '12': 130, '13': 133, '14': 137, '15': 140, '16': 143,
  '17': 147, '18': 150, '19': 154, '20': 158, '21': 162, '22': 165, '23': 169, '24': 174,
  '25': 178, '26': 182, '27': 187, '28': 191, '29': 196, '30': 200, '31': 205, '32': 210,
  '33': 215, '34': 221, '35': 226, '36': 232, '37': 237, '38': 243, '39': 249, '40': 255,
  '41': 261, '42': 267, '43': 274, '44': 280, '45': 287, '46': 294, '47': 301, '48': 309,
  '49': 316, '50': 324, '51': 332, '52': 340, '53': 348, '54': 357, '55': 365, '56': 374,
  '57': 383, '58': 392, '59': 402, '60': 412, '61': 422, '62': 432, '63': 442, '64': 453,
  '65': 464, '66': 475, '67': 487, '68': 499, '69': 511, '70': 523, '71': 536, '72': 549,
  '73': 562, '74': 576, '75': 590, '76': 604, '77': 619, '78': 634, '79': 649, '80': 665,
  '81': 681, '82': 698, '83': 715, '84': 732, '85': 750, '86': 768, '87': 787, '88': 806,
  '89': 825, '90': 845, '91': 866, '92': 887, '93': 909, '94': 931, '95': 953, '96': 976,
};

const EIA96_MULT: Record<string, number> = {
  Z: 0.001, Y: 0.01, R: 0.01, X: 0.1, S: 0.1, A: 1, B: 10, H: 10, C: 100, D: 1000, E: 10000, F: 100000,
};

const COMPONENT_DESIGNATORS = [
  { prefix: 'R / RN', component: 'Resistor / Red de resistencias', notes: 'Limita corriente, fija divisores de tensión o pull-up/pull-down.' },
  { prefix: 'C', component: 'Capacitor (Cerámico MLCC / Polímero / Electrolítico)', notes: 'Desacoplo, filtrado de rizado, acoplamiento AC o temporización.' },
  { prefix: 'L / FL', component: 'Inductor / Bobina / Filtro EMI', notes: 'Almacenamiento magnético en convertidores Buck/Boost o supresión de ruido.' },
  { prefix: 'D / ZD / TVS', component: 'Diodo / Zener / Supresor TVS', notes: 'Rectificación, protección contra inversión, recorte de sobretensión y ESD.' },
  { prefix: 'Q', component: 'Transistor (MOSFET / BJT)', notes: 'Conmutación de potencia, carga, aislamiento de líneas o amplificación.' },
  { prefix: 'U / IC', component: 'Circuito Integrado (PMIC, SoC, LDO, PWM, Lógica)', notes: 'Controladores, reguladores, memorias, microcontroladores.' },
  { prefix: 'F / PTC', component: 'Fusible / Termistor rearmable', notes: 'Protección contra sobrecorriente en líneas de entrada o periféricos.' },
  { prefix: 'Y / X', component: 'Cristal de cuarzo / Oscilador', notes: 'Referencia de reloj (32.768 kHz RTC, 19.2 MHz, 24 MHz, etc.).' },
  { prefix: 'J / CN', component: 'Conector (FPC, B2B, USB, Batería)', notes: 'Interfaz mecánica hacia pantallas, cámaras, flex y alimentación.' },
  { prefix: 'TP', component: 'Test Point (Punto de prueba)', notes: 'Pad expuesto en PCB para verificación de señales en fábrica o laboratorio.' },
];

const SMD_PACKAGES = [
  { code: '01005', metric: '0.4 × 0.2 mm', notes: 'Ultracompacto en smartphones de alta densidad (requiere microscopio y punta fina).' },
  { code: '0201', metric: '0.6 × 0.3 mm', notes: 'Estándar común en placas móviles modernas alrededor de SoC y PMIC.' },
  { code: '0402', metric: '1.0 × 0.5 mm', notes: 'Frecuente en placas de portátiles, placas base y móviles.' },
  { code: '0603', metric: '1.6 × 0.8 mm', notes: 'Común en placas de PC, fuentes auxiliares y módulos.' },
  { code: '0805 / 1206', metric: '2.0 × 1.25 mm / 3.2 × 1.6 mm', notes: 'Mayor disipación de potencia, resistencias sense o capacitores de entrada.' },
  { code: 'SOT-23 / SOT-223', metric: '3 a 6 pines con pestaña', notes: 'Transistores MOSFET pequeños, diodos dobles y LDOs.' },
  { code: 'QFN / DFN', metric: 'Sin pines salientes (pads inferiores)', notes: 'Controladores USB-PD, PMICs secundarios y reguladores DC-DC.' },
  { code: 'BGA / WLCSP', metric: 'Matriz de esferas inferior', notes: 'SoC, RAM, NAND, PMIC principal y chips de vidrio desnudo (WLCSP).' },
];

const GLOSSARY_ENTRIES = [
  { term: 'Modo Diodo (Caída de tensión)', category: 'Medición', desc: 'Prueba en frío (equipo sin energía) con punta roja a GND y negra en línea a medir (o viceversa según referencia) para estimar integridad de uniones semiconductoras respecto a masa.' },
  { term: 'PMIC (Power Management IC)', category: 'Arquitectura', desc: 'Circuito integrado encargado de secuenciar, regular y supervisar múltiples rieles Buck y LDO en un dispositivo.' },
  { term: 'LDO (Low-Dropout Regulator)', category: 'Alimentación', desc: 'Regulador lineal de baja caída con muy bajo ruido de salida, usado para sensores, relojes y circuitos analógicos.' },
  { term: 'Buck / Step-Down', category: 'Alimentación', desc: 'Convertidor conmutado eficiente que reduce una tensión DC de entrada hacia una tensión menor usando inductor y diodo/MOSFET.' },
  { term: 'Boost / Step-Up', category: 'Alimentación', desc: 'Convertidor conmutado que eleva la tensión (ej. retroiluminación LCD o flash).' },
  { term: 'Bus I2C / SMBus', category: 'Comunicación', desc: 'Bus serie síncrono de dos hilos (SDA datos, SCL reloj) con resistencias pull-up; un corto en una línea puede bloquear múltiples sensores.' },
  { term: 'PPBUS / VSYS / VPH_PWR', category: 'Nomenclatura', desc: 'Nombres habituales según fabricante (Apple / Qualcomm / MTK) para el riel principal de potencia del sistema.' },
  { term: 'ESD (Electrostatic Discharge)', category: 'Seguridad', desc: 'Descarga rápida de electricidad estática capaz de perforar óxidos de puerta en semiconductores CMOS.' },
  { term: 'Reballing', category: 'Proceso', desc: 'Reemplazo de las esferas de soldadura en la base de un encapsulado BGA tras desoldarlo y limpiar pads.' },
  { term: 'NTC (Negative Temperature Coefficient)', category: 'Sensores', desc: 'Termistor cuya resistencia disminuye al aumentar la temperatura; crítico en paquetes de batería para autorizar la carga.' },
];

function formatOhms(ohms: number): string {
  if (!Number.isFinite(ohms) || ohms < 0) return 'Valor inválido';
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(3).replace(/\.?0+$/, '')} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(3).replace(/\.?0+$/, '')} kΩ`;
  return `${ohms.toFixed(3).replace(/\.?0+$/, '')} Ω`;
}

export function ToolsModule() {
  const [activeTab, setActiveTab] = useState<ToolTab>('ohm');

  // Ohm's Law Solver
  const [voltage, setVoltage] = useState('12');
  const [current, setCurrent] = useState('1.5');
  const [resistance, setResistance] = useState('');
  const [power, setPower] = useState('');

  // Voltage Divider
  const [vin, setVin] = useState('5');
  const [r1, setR1] = useState('10000');
  const [r2, setR2] = useState('10000');

  // Resistor Color Code (4-band)
  const [b1, setB1] = useState(1); // Marrón
  const [b2, setB2] = useState(0); // Negro
  const [bMult, setBMult] = useState(2); // Rojo x100 -> 1k
  const [bTol, setBTol] = useState(10); // Dorado ±5%

  // SMD Decoder
  const [smdCode, setSmdCode] = useState('472');

  // Unit Converter
  const [unitCategory, setUnitCategory] = useState<'voltage' | 'current' | 'resistance' | 'capacitance'>('capacitance');
  const [unitValue, setUnitValue] = useState('10');
  const [unitFrom, setUnitFrom] = useState('uF');

  // Glossary Search
  const [dictQuery, setDictQuery] = useState('');

  // Ohm Solver Calculation
  const ohmResult = useMemo(() => {
    const v = voltage !== '' ? Number(voltage) : null;
    const i = current !== '' ? Number(current) : null;
    const r = resistance !== '' ? Number(resistance) : null;
    const p = power !== '' ? Number(power) : null;

    const validNums = [v, i, r, p].filter((x) => x !== null && Number.isFinite(x) && x > 0);
    if (validNums.length !== 2) {
      return { error: 'Introduce exactamente 2 valores positivos para calcular los otros 2.' };
    }

    let V = v ?? 0;
    let I = i ?? 0;
    let R = r ?? 0;
    let P = p ?? 0;

    if (v && i) {
      R = v / i;
      P = v * i;
    } else if (v && r) {
      I = v / r;
      P = (v * v) / r;
    } else if (v && p) {
      I = p / v;
      R = (v * v) / p;
    } else if (i && r) {
      V = i * r;
      P = i * i * r;
    } else if (i && p) {
      V = p / i;
      R = p / (i * i);
    } else if (r && p) {
      V = Math.sqrt(p * r);
      I = Math.sqrt(p / r);
    }

    return { V, I, R, P };
  }, [voltage, current, resistance, power]);

  const dividerVout = useMemo(() => {
    const vi = Number(vin);
    const rv1 = Number(r1);
    const rv2 = Number(r2);
    if (!Number.isFinite(vi) || !Number.isFinite(rv1) || !Number.isFinite(rv2) || rv1 + rv2 <= 0) {
      return null;
    }
    return (vi * rv2) / (rv1 + rv2);
  }, [vin, r1, r2]);

  const colorOhmResult = useMemo(() => {
    const d1 = COLOR_BANDS[b1]?.value ?? 0;
    const d2 = COLOR_BANDS[b2]?.value ?? 0;
    const mult = COLOR_BANDS[bMult]?.mult ?? 1;
    const tol = COLOR_BANDS[bTol]?.tol || '±5%';
    const val = (d1 * 10 + d2) * mult;
    return `${formatOhms(val)} ${tol}`;
  }, [b1, b2, bMult, bTol]);

  const smdDecoded = useMemo(() => {
    const code = smdCode.trim().toUpperCase();
    if (!code) return 'Ingresa un código SMD (ej. 472, 1001, 4R7, 01C).';
    if (/^\d*R\d+$/.test(code) || /^\d+R\d*$/.test(code)) {
      const val = Number(code.replace('R', '.'));
      return Number.isFinite(val) ? `${formatOhms(val)} (notación R decimal)` : 'Código no reconocido';
    }
    if (/^\d{3}$/.test(code)) {
      const val = Number(code.slice(0, 2)) * Math.pow(10, Number(code[2]));
      return `${formatOhms(val)} (estándar 3 dígitos ±5%)`;
    }
    if (/^\d{4}$/.test(code)) {
      const val = Number(code.slice(0, 3)) * Math.pow(10, Number(code[3]));
      return `${formatOhms(val)} (precisión 4 dígitos ±1%)`;
    }
    if (/^\d{2}[A-Z]$/.test(code)) {
      const base = EIA96_BASE[code.slice(0, 2)];
      const mult = EIA96_MULT[code[2]];
      if (base && mult !== undefined) {
        return `${formatOhms(base * mult)} (EIA-96 1%)`;
      }
    }
    return 'Formato no reconocido en tabla estándar (3/4 dígitos, R decimal o EIA-96).';
  }, [smdCode]);

  const unitConversions = useMemo(() => {
    const val = Number(unitValue);
    if (!Number.isFinite(val)) return [];
    const tables: Record<string, Record<string, number>> = {
      voltage: { kV: 1000, V: 1, mV: 0.001, uV: 0.000001 },
      current: { A: 1, mA: 0.001, uA: 0.000001 },
      resistance: { MΩ: 1_000_000, kΩ: 1_000, Ω: 1, mΩ: 0.001 },
      capacitance: { F: 1, mF: 1e-3, uF: 1e-6, nF: 1e-9, pF: 1e-12 },
    };
    const scale = tables[unitCategory];
    const baseFactor = scale[unitFrom] ?? Object.values(scale)[0];
    const baseVal = val * baseFactor;
    return Object.entries(scale).map(([unit, factor]) => ({
      unit,
      converted: baseVal / factor,
    }));
  }, [unitCategory, unitValue, unitFrom]);

  const filteredGlossary = useMemo(() => {
    const q = dictQuery.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.desc.toLowerCase().includes(q)
    );
  }, [dictQuery]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[#E6EDF5]">Herramientas Técnicas y Calculadoras</h2>
        <p className="text-sm text-[#9BA7B8] mt-1">
          Cálculos eléctricos precisos, decodificación de resistencias SMD/bandas, conversión de unidades y glosario técnico.
        </p>
      </div>

      {/* Tool Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#121721] border border-[#253042] rounded-xl">
        {(
          [
            { id: 'ohm', label: 'Ley de Ohm y Divisor' },
            { id: 'resistor', label: 'Resistencias SMD y Colores' },
            { id: 'units', label: 'Conversor de Unidades' },
            { id: 'codes', label: 'Códigos y Encapsulados' },
            { id: 'dictionary', label: 'Glosario y Diccionario' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              activeTab === t.id ? 'bg-[#2563EB] text-white' : 'text-[#9BA7B8] hover:text-[#E6EDF5]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. Ohm & Voltage Divider */}
      {activeTab === 'ohm' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#00B4D8]" />
              <h3 className="text-base font-semibold text-[#E6EDF5]">Calculadora de Ley de Ohm y Potencia</h3>
            </div>
            <p className="text-xs text-[#9BA7B8]">
              Deja vacíos los dos campos que deseas calcular e ingresa exactamente dos valores conocidos.
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Voltaje V (Voltios)</span>
                <input
                  type="number"
                  step="any"
                  value={voltage}
                  onChange={(e) => setVoltage(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Corriente I (Amperios)</span>
                <input
                  type="number"
                  step="any"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Resistencia R (Ohmios)</span>
                <input
                  type="number"
                  step="any"
                  value={resistance}
                  onChange={(e) => setResistance(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Potencia P (Vatios)</span>
                <input
                  type="number"
                  step="any"
                  value={power}
                  onChange={(e) => setPower(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setVoltage('');
                  setCurrent('');
                  setResistance('');
                  setPower('');
                }}
                className="text-xs text-[#00B4D8] hover:underline"
              >
                Limpiar campos
              </button>
            </div>

            <div className="bg-[#0B0E14] border border-[#253042] rounded-lg p-4 text-xs">
              {'error' in ohmResult ? (
                <p className="text-amber-400">{ohmResult.error}</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
                  <div>
                    <p className="text-[#64748B]">V</p>
                    <p className="text-sm font-semibold text-[#E6EDF5]">{ohmResult.V.toFixed(4).replace(/\.?0+$/, '')} V</p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">I</p>
                    <p className="text-sm font-semibold text-[#E6EDF5]">{ohmResult.I.toFixed(4).replace(/\.?0+$/, '')} A</p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">R</p>
                    <p className="text-sm font-semibold text-[#00B4D8]">{formatOhms(ohmResult.R)}</p>
                  </div>
                  <div>
                    <p className="text-[#64748B]">P</p>
                    <p className="text-sm font-semibold text-[#3B82F6]">{ohmResult.P.toFixed(4).replace(/\.?0+$/, '')} W</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#E6EDF5]">Divisor de Voltaje Resistivo</h3>
            <p className="text-xs text-[#9BA7B8]">
              Calcula la tensión de salida sin carga: <span className="font-mono">Vout = Vin × R2 / (R1 + R2)</span>
            </p>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Vin (V)</span>
                <input
                  type="number"
                  step="any"
                  value={vin}
                  onChange={(e) => setVin(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">R1 (Ω)</span>
                <input
                  type="number"
                  step="any"
                  value={r1}
                  onChange={(e) => setR1(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
                />
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">R2 (Ω)</span>
                <input
                  type="number"
                  step="any"
                  value={r2}
                  onChange={(e) => setR2(e.target.value)}
                  className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
                />
              </label>
            </div>
            <div className="bg-[#0B0E14] border border-[#253042] rounded-lg p-4">
              <p className="text-xs text-[#64748B]">Voltaje de salida calculado (Vout)</p>
              <p className="text-xl font-bold font-mono tabular-nums text-[#00B4D8] mt-1">
                {dividerVout !== null ? `${dividerVout.toFixed(4).replace(/\.?0+$/, '')} V` : 'Valores inválidos'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Resistor Decoder */}
      {activeTab === 'resistor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#E6EDF5]">Decodificador SMD (3 dígitos, 4 dígitos, R y EIA-96)</h3>
            <label className="space-y-1 block text-xs">
              <span className="text-[#9BA7B8]">Código impreso en el componente</span>
              <input
                type="text"
                value={smdCode}
                onChange={(e) => setSmdCode(e.target.value)}
                placeholder="Ej. 472, 1001, 4R7, 01C"
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono uppercase"
              />
            </label>
            <div className="bg-[#0B0E14] border border-[#253042] rounded-lg p-4">
              <p className="text-xs text-[#64748B]">Resultado decodificado</p>
              <p className="text-lg font-bold font-mono text-[#00B4D8] mt-1">{smdDecoded}</p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {['103', '472', '1002', '4R7', 'R10', '01C', '68B'].map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setSmdCode(ex)}
                  className="px-2.5 py-1 bg-[#0B0E14] border border-[#253042] rounded font-mono text-[#9BA7B8] hover:text-white"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-[#E6EDF5]">Código de Colores (4 Bandas)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Banda 1</span>
                <select
                  value={b1}
                  onChange={(e) => setB1(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                >
                  {COLOR_BANDS.slice(1, 10).map((c, idx) => (
                    <option key={c.name} value={idx + 1}>
                      {c.name} ({c.value})
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Banda 2</span>
                <select
                  value={b2}
                  onChange={(e) => setB2(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                >
                  {COLOR_BANDS.slice(0, 10).map((c, idx) => (
                    <option key={c.name} value={idx}>
                      {c.name} ({c.value})
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Multiplicador</span>
                <select
                  value={bMult}
                  onChange={(e) => setBMult(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                >
                  {COLOR_BANDS.map((c, idx) => (
                    <option key={c.name} value={idx}>
                      {c.name} (×{c.mult})
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1 block">
                <span className="text-[#9BA7B8]">Tolerancia</span>
                <select
                  value={bTol}
                  onChange={(e) => setBTol(Number(e.target.value))}
                  className="w-full px-2.5 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
                >
                  {COLOR_BANDS.map((c, idx) =>
                    c.tol ? (
                      <option key={c.name} value={idx}>
                        {c.name} ({c.tol})
                      </option>
                    ) : null
                  )}
                </select>
              </label>
            </div>

            {/* Visual resistor preview */}
            <div className="bg-[#0B0E14] border border-[#253042] rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center">
                <div className="w-8 h-1 bg-[#9BA7B8]" />
                <div className="w-40 h-10 bg-[#D6B88D] rounded-lg flex items-center justify-around px-3">
                  <div className="w-3 h-full" style={{ backgroundColor: COLOR_BANDS[b1]?.hex }} />
                  <div className="w-3 h-full" style={{ backgroundColor: COLOR_BANDS[b2]?.hex }} />
                  <div className="w-3 h-full" style={{ backgroundColor: COLOR_BANDS[bMult]?.hex }} />
                  <div className="w-3 h-full ml-3" style={{ backgroundColor: COLOR_BANDS[bTol]?.hex }} />
                </div>
                <div className="w-8 h-1 bg-[#9BA7B8]" />
              </div>
              <p className="text-lg font-bold font-mono text-[#00B4D8]">{colorOhmResult}</p>
            </div>
          </div>
        </div>
      )}

      {/* 3. Unit Converter */}
      {activeTab === 'units' && (
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-6 space-y-5 max-w-3xl">
          <h3 className="text-base font-semibold text-[#E6EDF5]">Conversor de Unidades Eléctricas</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1 block">
              <span className="text-[#9BA7B8]">Magnitud</span>
              <select
                value={unitCategory}
                onChange={(e) => {
                  const cat = e.target.value as typeof unitCategory;
                  setUnitCategory(cat);
                  setUnitFrom(cat === 'voltage' ? 'V' : cat === 'current' ? 'mA' : cat === 'resistance' ? 'kΩ' : 'uF');
                }}
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              >
                <option value="capacitance">Capacitancia (F / uF / nF / pF)</option>
                <option value="resistance">Resistencia (MΩ / kΩ / Ω / mΩ)</option>
                <option value="voltage">Voltaje (kV / V / mV / uV)</option>
                <option value="current">Corriente (A / mA / uA)</option>
              </select>
            </label>
            <label className="space-y-1 block">
              <span className="text-[#9BA7B8]">Valor</span>
              <input
                type="number"
                step="any"
                value={unitValue}
                onChange={(e) => setUnitValue(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5] font-mono tabular-nums"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-[#9BA7B8]">Unidad origen</span>
              <select
                value={unitFrom}
                onChange={(e) => setUnitFrom(e.target.value)}
                className="w-full px-3 py-2 bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              >
                {unitConversions.map((u) => (
                  <option key={u.unit} value={u.unit}>
                    {u.unit}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {unitConversions.map((u) => (
              <div key={u.unit} className="p-3 bg-[#0B0E14] border border-[#253042] rounded-lg">
                <p className="text-xs text-[#64748B]">{u.unit}</p>
                <p className="text-sm font-mono tabular-nums font-semibold text-[#E6EDF5] mt-1 break-all">
                  {Number(u.converted.toPrecision(6)).toString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Component Codes & Packages */}
      {activeTab === 'codes' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#00B4D8]" />
              <h3 className="text-sm font-semibold text-[#E6EDF5]">Designadores de referencia en PCB</h3>
            </div>
            <div className="divide-y divide-[#253042] text-xs">
              {COMPONENT_DESIGNATORS.map((d) => (
                <div key={d.prefix} className="py-2.5 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#00B4D8]">{d.prefix}</span>
                    <span className="font-medium text-[#E6EDF5]">{d.component}</span>
                  </div>
                  <p className="text-[#9BA7B8]">{d.notes}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#E6EDF5]">Encapsulados SMD y BGA frecuentes</h3>
            <div className="divide-y divide-[#253042] text-xs">
              {SMD_PACKAGES.map((p) => (
                <div key={p.code} className="py-2.5 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-[#E6EDF5]">{p.code}</span>
                    <span className="font-mono text-[#00B4D8]">{p.metric}</span>
                  </div>
                  <p className="text-[#9BA7B8]">{p.notes}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Technical Glossary & Component Dictionary */}
      {activeTab === 'dictionary' && (
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-[#E6EDF5]">Glosario Técnico y Diccionario de Componentes</h3>
            <div className="relative sm:w-72">
              <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dictQuery}
                onChange={(e) => setDictQuery(e.target.value)}
                placeholder="Buscar término (PMIC, LDO, Buck, I2C...)"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#0B0E14] border border-[#253042] rounded-lg text-[#E6EDF5]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredGlossary.map((g) => (
              <div key={g.term} className="p-4 bg-[#0B0E14] border border-[#253042] rounded-lg space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#E6EDF5]">{g.term}</span>
                  <span className="text-[#00B4D8]">{g.category}</span>
                </div>
                <p className="text-[#9BA7B8] leading-relaxed">{g.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
