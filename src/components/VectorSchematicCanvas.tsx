interface Props {
  diagramId: 'usbc_pd' | 'pmic_tree' | 'vrm_buck';
  searchQuery?: string;
}

export function VectorSchematicCanvas({ diagramId, searchQuery = '' }: Props) {
  const q = searchQuery.trim().toLowerCase();
  const isHighlighted = (label: string) => q.length > 1 && label.toLowerCase().includes(q);

  const boxStyle = (label: string, accent = '#00B4D8') => ({
    fill: isHighlighted(label) ? '#152A3D' : '#121721',
    stroke: isHighlighted(label) ? '#38BDF8' : accent,
    strokeWidth: isHighlighted(label) ? 2.5 : 1.5,
  });

  if (diagramId === 'usbc_pd') {
    return (
      <svg viewBox="0 0 920 460" className="w-full h-auto select-none">
        <rect x="0" y="0" width="920" height="460" fill="#0B0E14" rx="8" />
        <text x="28" y="36" fill="#E6EDF5" fontSize="15" fontWeight="600">
          Arquitectura Genérica USB Type-C Power Delivery (Referencia abierta — No específica de modelo)
        </text>

        {/* Receptacle */}
        <rect x="40" y="95" width="160" height="270" rx="6" {...boxStyle('Receptáculo USB-C VBUS CC1 CC2 D+ D-', '#3B82F6')} />
        <text x="120" y="125" textAnchor="middle" fill="#93C5FD" fontSize="13" fontWeight="600">Receptáculo USB-C</text>
        <text x="60" y="160" fill="#E6EDF5" fontSize="12">Pines VBUS (5V–20V)</text>
        <text x="60" y="205" fill="#00B4D8" fontSize="12">CC1 / CC2 (Config)</text>
        <text x="60" y="255" fill="#9BA7B8" fontSize="12">D+ / D- (USB 2.0)</text>
        <text x="60" y="305" fill="#9BA7B8" fontSize="12">TX/RX (SuperSpeed)</text>
        <text x="60" y="345" fill="#64748B" fontSize="12">GND (Retorno común)</text>

        {/* ESD / OVP */}
        <rect x="275" y="95" width="160" height="90" rx="6" {...boxStyle('Protección OVP / ESD VBUS', '#00B4D8')} />
        <text x="355" y="132" textAnchor="middle" fill="#E6EDF5" fontSize="13" fontWeight="600">Protección OVP / TVS</text>
        <text x="355" y="155" textAnchor="middle" fill="#9BA7B8" fontSize="11">Corte por sobretensión</text>

        {/* PD Controller */}
        <rect x="275" y="210" width="180" height="100" rx="6" {...boxStyle('Controlador USB-PD CC1 CC2 Rd 5.1k', '#00B4D8')} />
        <text x="365" y="245" textAnchor="middle" fill="#E6EDF5" fontSize="13" fontWeight="600">Controlador USB-PD</text>
        <text x="365" y="268" textAnchor="middle" fill="#9BA7B8" fontSize="11">Resistencias Rd (5.1 kΩ)</text>
        <text x="365" y="288" textAnchor="middle" fill="#9BA7B8" fontSize="11">Negociación BMC / I2C</text>

        {/* Charger IC */}
        <rect x="530" y="95" width="170" height="110" rx="6" {...boxStyle('IC Cargador / Buck-Boost VSYS', '#16A34A')} />
        <text x="615" y="132" textAnchor="middle" fill="#E6EDF5" fontSize="13" fontWeight="600">IC Cargador DC-DC</text>
        <text x="615" y="155" textAnchor="middle" fill="#9BA7B8" fontSize="11">Gestión VBUS → VSYS</text>
        <text x="615" y="175" textAnchor="middle" fill="#9BA7B8" fontSize="11">Carga controlada batería</text>

        {/* SoC / EC */}
        <rect x="530" y="235" width="170" height="90" rx="6" {...boxStyle('SoC / EC Bus I2C SMBus', '#3B82F6')} />
        <text x="615" y="272" textAnchor="middle" fill="#E6EDF5" fontSize="13" fontWeight="600">SoC / EC Principal</text>
        <text x="615" y="294" textAnchor="middle" fill="#9BA7B8" fontSize="11">Telemetría I2C / IRQ</text>

        {/* Battery */}
        <rect x="760" y="95" width="120" height="110" rx="6" {...boxStyle('Batería Li-Ion Pack NTC', '#D97706')} />
        <text x="820" y="138" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="600">Batería</text>
        <text x="820" y="162" textAnchor="middle" fill="#9BA7B8" fontSize="11">VBAT + Sensor NTC</text>

        {/* Lines */}
        <path d="M200 155 L275 155" stroke="#3B82F6" strokeWidth="2.5" />
        <path d="M435 140 L530 140" stroke="#3B82F6" strokeWidth="2.5" />
        <path d="M200 202 L240 202 L240 250 L275 250" stroke="#00B4D8" strokeWidth="2" fill="none" />
        <path d="M455 275 L530 275" stroke="#9BA7B8" strokeWidth="1.5" strokeDasharray="5 4" />
        <path d="M700 150 L760 150" stroke="#D97706" strokeWidth="2.5" />
        <path d="M615 205 L615 235" stroke="#9BA7B8" strokeWidth="1.5" />

        <text x="28" y="425" fill="#64748B" fontSize="11">
          Nota: Diagrama conceptual estándar USB-IF. La presencia de OVP discreto o controlador integrado varía según diseño OEM.
        </text>
      </svg>
    );
  }

  if (diagramId === 'pmic_tree') {
    return (
      <svg viewBox="0 0 920 460" className="w-full h-auto select-none">
        <rect x="0" y="0" width="920" height="460" fill="#0B0E14" rx="8" />
        <text x="28" y="36" fill="#E6EDF5" fontSize="15" fontWeight="600">
          Árbol Genérico de Alimentación Móvil (PMIC Buck / LDO) — Referencia Conceptual
        </text>

        <rect x="40" y="170" width="145" height="90" rx="6" {...boxStyle('VSYS / Línea Principal', '#D97706')} />
        <text x="112" y="210" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="600">Línea Principal</text>
        <text x="112" y="232" textAnchor="middle" fill="#9BA7B8" fontSize="11">VSYS / B+ (~3.8–4.4V)</text>

        <rect x="255" y="110" width="185" height="210" rx="6" {...boxStyle('PMIC Principal Secuencia Power Good', '#00B4D8')} />
        <text x="347" y="148" textAnchor="middle" fill="#E6EDF5" fontSize="14" fontWeight="600">PMIC Principal</text>
        <text x="347" y="174" textAnchor="middle" fill="#9BA7B8" fontSize="11">Secuenciador de encendido</text>
        <text x="347" y="196" textAnchor="middle" fill="#9BA7B8" fontSize="11">Oscilador RTC 32.768 kHz</text>
        <text x="347" y="218" textAnchor="middle" fill="#9BA7B8" fontSize="11">Convertidores Buck</text>
        <text x="347" y="240" textAnchor="middle" fill="#9BA7B8" fontSize="11">Reguladores LDO</text>
        <text x="347" y="275" textAnchor="middle" fill="#38BDF8" fontSize="11">Señal PS_HOLD / PWR_GOOD</text>

        <rect x="520" y="75" width="350" height="80" rx="6" {...boxStyle('Buck CPU GPU DRAM Inductores', '#3B82F6')} />
        <text x="540" y="106" fill="#93C5FD" fontSize="13" fontWeight="600">Salidas Buck (Alta corriente + Inductores)</text>
        <text x="540" y="130" fill="#9BA7B8" fontSize="11">Núcleos SoC (CPU/GPU), Memoria LPDDR, Sub-regulación IO</text>

        <rect x="520" y="180" width="350" height="80" rx="6" {...boxStyle('LDO Sensores Cámaras RF E/S', '#16A34A')} />
        <text x="540" y="211" fill="#4ADE80" fontSize="13" fontWeight="600">Salidas LDO (Bajo ruido)</text>
        <text x="540" y="235" fill="#9BA7B8" fontSize="11">Sensores I2C, Módulos de cámara, Audio, Transceptor RF</text>

        <rect x="520" y="285" width="350" height="80" rx="6" {...boxStyle('Almacenamiento NAND UFS eMMC', '#00B4D8')} />
        <text x="540" y="316" fill="#38BDF8" fontSize="13" fontWeight="600">Alimentación Almacenamiento (VCC / VCCQ)</text>
        <text x="540" y="340" fill="#9BA7B8" fontSize="11">Memoria UFS / eMMC / NVMe (requiere secuencia estable)</text>

        <path d="M185 215 L255 215" stroke="#D97706" strokeWidth="2.5" />
        <path d="M440 145 L520 115" stroke="#3B82F6" strokeWidth="2" />
        <path d="M440 215 L520 220" stroke="#16A34A" strokeWidth="2" />
        <path d="M440 285 L520 325" stroke="#00B4D8" strokeWidth="2" />

        <text x="28" y="425" fill="#64748B" fontSize="11">
          Nota: Los voltajes exactos y el orden de habilitación dependen estrictamente del esquema del fabricante.
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 920 460" className="w-full h-auto select-none">
      <rect x="0" y="0" width="920" height="460" fill="#0B0E14" rx="8" />
      <text x="28" y="36" fill="#E6EDF5" fontSize="15" fontWeight="600">
        Topología Estándar Buck Síncrono VRM (Referencia de Circuitos — No específica de modelo)
      </text>

      <rect x="45" y="100" width="150" height="80" rx="6" {...boxStyle('VIN Entrada B+ 19V 20V', '#D97706')} />
      <text x="120" y="135" textAnchor="middle" fill="#FBBF24" fontSize="13" fontWeight="600">Entrada VIN / B+</text>
      <text x="120" y="158" textAnchor="middle" fill="#9BA7B8" fontSize="11">Capacitores de entrada</text>

      <rect x="260" y="100" width="145" height="80" rx="6" {...boxStyle('MOSFET High Side HS', '#3B82F6')} />
      <text x="332" y="135" textAnchor="middle" fill="#93C5FD" fontSize="13" fontWeight="600">MOSFET High-Side</text>
      <text x="332" y="158" textAnchor="middle" fill="#9BA7B8" fontSize="11">Conmutación superior</text>

      <rect x="260" y="235" width="145" height="80" rx="6" {...boxStyle('MOSFET Low Side LS GND', '#3B82F6')} />
      <text x="332" y="270" textAnchor="middle" fill="#93C5FD" fontSize="13" fontWeight="600">MOSFET Low-Side</text>
      <text x="332" y="293" textAnchor="middle" fill="#9BA7B8" fontSize="11">Retorno síncrono a GND</text>

      <rect x="480" y="100" width="155" height="80" rx="6" {...boxStyle('Inductor Bobina L Fase SW', '#00B4D8')} />
      <text x="557" y="135" textAnchor="middle" fill="#38BDF8" fontSize="13" fontWeight="600">Inductor de Fase (L)</text>
      <text x="557" y="158" textAnchor="middle" fill="#9BA7B8" fontSize="11">Nodo de conmutación SW</text>

      <rect x="705" y="100" width="165" height="80" rx="6" {...boxStyle('VOUT Salida Carga Capacitores', '#16A34A')} />
      <text x="787" y="135" textAnchor="middle" fill="#4ADE80" fontSize="13" fontWeight="600">Salida Regulada VOUT</text>
      <text x="787" y="158" textAnchor="middle" fill="#9BA7B8" fontSize="11">Filtro LC → Carga</text>

      <rect x="45" y="235" width="165" height="90" rx="6" {...boxStyle('Controlador PWM Driver Gate FB', '#00B4D8')} />
      <text x="127" y="268" textAnchor="middle" fill="#E6EDF5" fontSize="13" fontWeight="600">Controlador PWM</text>
      <text x="127" y="290" textAnchor="middle" fill="#9BA7B8" fontSize="11">Drivers UGATE / LGATE</text>
      <text x="127" y="310" textAnchor="middle" fill="#9BA7B8" fontSize="11">Lazo Feedback (FB)</text>

      <path d="M195 140 L260 140" stroke="#D97706" strokeWidth="2.5" />
      <path d="M405 140 L480 140" stroke="#00B4D8" strokeWidth="2.5" />
      <path d="M405 275 L442 275 L442 140" stroke="#3B82F6" strokeWidth="2" fill="none" />
      <path d="M635 140 L705 140" stroke="#16A34A" strokeWidth="2.5" />
      <path d="M210 265 L260 265" stroke="#9BA7B8" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M210 250 L235 250 L235 160 L260 160" stroke="#9BA7B8" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
      <path d="M787 180 L787 360 L127 360 L127 325" stroke="#16A34A" strokeWidth="1.5" strokeDasharray="6 4" fill="none" />

      <text x="28" y="425" fill="#64748B" fontSize="11">
        Nota de diagnóstico: Un corto en MOSFET High-Side puede transferir VIN directamente hacia la salida VOUT.
      </text>
    </svg>
  );
}
