import {
  Bot,
  Cpu,
  FileCode2,
  FolderSearch,
  ShieldAlert,
  Stethoscope,
  Wrench,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import type { NavSection } from '../types/electrofix';

interface HomeModuleProps {
  onNavigate: (section: NavSection) => void;
  stats: {
    devicesCount: number;
    schematicsCount: number;
    diagnosticsCount: number;
    analysesCount: number;
  };
  userName?: string;
}

export function HomeModule({ onNavigate, stats, userName }: HomeModuleProps) {
  const quickModules: Array<{
    id: NavSection;
    title: string;
    description: string;
    icon: typeof Bot;
    actionLabel: string;
  }> = [
    {
      id: 'assistant',
      title: 'Asistente Técnico IA',
      description:
        'Consultas estructuradas en 7 pasos con diferenciación explícita entre datos confirmados, hipótesis e incógnitas.',
      icon: Bot,
      actionLabel: 'Abrir asistente',
    },
    {
      id: 'diagnostics',
      title: 'Diagnóstico Guiado de Fallas',
      description:
        'Generación de informes orientativos por marca, modelo, síntoma y antecedentes con enlaces a documentación.',
      icon: Stethoscope,
      actionLabel: 'Nuevo diagnóstico',
    },
    {
      id: 'board-analyzer',
      title: 'Analizador Visual de Placas',
      description:
        'Inspección de fotografías de PCB para identificar zonas, conectores, encapsulados y anomalías visibles.',
      icon: Cpu,
      actionLabel: 'Analizar placa',
    },
    {
      id: 'devices',
      title: 'Catálogo Multimarca',
      description:
        'Fichas técnicas de móviles, computadoras y electrónica con estado de verificación y registro de variantes.',
      icon: FolderSearch,
      actionLabel: 'Explorar catálogo',
    },
    {
      id: 'schematics',
      title: 'Biblioteca de Esquemas',
      description:
        'Visor técnico con zoom, búsqueda y control estricto de procedencia, revisión de placa y licencias.',
      icon: FileCode2,
      actionLabel: 'Ver esquemas',
    },
    {
      id: 'tools',
      title: 'Calculadoras y Herramientas',
      description:
        'Ley de Ohm, divisor de voltaje, decodificador SMD/colores, conversor de unidades y glosario técnico.',
      icon: Wrench,
      actionLabel: 'Abrir herramientas',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#121721] border border-[#253042] rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#00B4D8] tracking-wide">
              Centro de Ingeniería y Soporte Multimarca{userName ? ` · Sesión activa: ${userName}` : ''}
            </p>
            <h1 className="text-2xl lg:text-4xl font-bold text-[#E6EDF5] leading-tight">
              Plataforma profesional de diagnóstico y documentación electrónica
            </h1>
            <p className="text-sm lg:text-base text-[#9BA7B8] leading-relaxed max-w-2xl">
              Centraliza fichas técnicas verificables, esquemas documentados, inspección visual de placas con IA y
              protocolos de diagnóstico seguro para dispositivos móviles, computadoras y equipos electrónicos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('assistant')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-lg transition-colors whitespace-nowrap"
            >
              <Bot className="w-4 h-4" />
              Consultar Asistente IA
            </button>
            <button
              type="button"
              onClick={() => onNavigate('diagnostics')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#181F2C] hover:bg-[#20293A] text-[#E6EDF5] border border-[#253042] rounded-lg transition-colors whitespace-nowrap"
            >
              <Stethoscope className="w-4 h-4 text-[#00B4D8]" />
              Iniciar Diagnóstico
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-full bg-[#0B0E14]">
          <img
            src="/src/assets/images/electrofix_lab_hero_1796812116963.jpg"
            alt="Estación de trabajo microelectrónica bajo microscopio trinocular"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E14]/90 via-[#0B0E14]/30 to-transparent lg:bg-gradient-to-r lg:from-[#121721] lg:via-transparent lg:to-transparent" />
        </div>
      </section>

      {/* Metrics Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-5">
          <p className="text-xs text-[#9BA7B8]">Dispositivos en catálogo</p>
          <p className="text-2xl font-bold text-[#E6EDF5] font-mono tabular-nums mt-1">{stats.devicesCount}</p>
        </div>
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-5">
          <p className="text-xs text-[#9BA7B8]">Esquemas y manuales</p>
          <p className="text-2xl font-bold text-[#E6EDF5] font-mono tabular-nums mt-1">{stats.schematicsCount}</p>
        </div>
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-5">
          <p className="text-xs text-[#9BA7B8]">Diagnósticos guardados</p>
          <p className="text-2xl font-bold text-[#00B4D8] font-mono tabular-nums mt-1">{stats.diagnosticsCount}</p>
        </div>
        <div className="bg-[#121721] border border-[#253042] rounded-xl p-5">
          <p className="text-xs text-[#9BA7B8]">Análisis visuales de PCB</p>
          <p className="text-2xl font-bold text-[#3B82F6] font-mono tabular-nums mt-1">{stats.analysesCount}</p>
        </div>
      </section>

      {/* Core Modules Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#E6EDF5]">Módulos operativos de ingeniería</h2>
          <button
            type="button"
            onClick={() => onNavigate('knowledge')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#00B4D8] hover:text-[#38BDF8] transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Ir a Base de Conocimientos
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onNavigate(mod.id)}
                className="group text-left bg-[#121721] hover:bg-[#181F2C] border border-[#253042] hover:border-[#3B82F6]/60 rounded-xl p-5 transition-colors flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Icon className="w-5 h-5 text-[#00B4D8]" />
                    <ArrowRight className="w-4 h-4 text-[#64748B] group-hover:text-[#E6EDF5] transition-colors" />
                  </div>
                  <h3 className="text-base font-semibold text-[#E6EDF5]">{mod.title}</h3>
                  <p className="text-xs text-[#9BA7B8] leading-relaxed">{mod.description}</p>
                </div>
                <span className="text-xs font-medium text-[#3B82F6] group-hover:text-[#60A5FA]">
                  {mod.actionLabel}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Safety & Integrity Mandate */}
      <section className="bg-[#121721] border border-[#253042] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#E6EDF5]">
              Criterio de rigor documental y seguridad eléctrica
            </h3>
            <p className="text-xs text-[#9BA7B8] leading-relaxed max-w-3xl">
              ELECTROFIX ASSISTANT distingue explícitamente entre datos verificados, hipótesis técnicas y especificaciones
              pendientes. No manipules fuentes conectadas a red AC, etapas de alta tensión ni baterías Li-Ion dañadas sin
              aislamiento galvánico y cualificación técnica adecuada.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('os-library')}
          className="px-4 py-2 text-xs font-medium bg-[#181F2C] hover:bg-[#20293A] text-[#E6EDF5] border border-[#253042] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Biblioteca de Sistemas
        </button>
      </section>
    </div>
  );
}
